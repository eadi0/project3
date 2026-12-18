import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { createOrderSchema, firstError } from "@/lib/validators";
import { deliveryChargeFor, evaluateCoupon } from "@/lib/pricing";
import { generateOrderNumber, reserveStock, StockError } from "@/lib/orders";
import { confirmOrder } from "@/lib/checkout";
import { createGatewayOrder, razorpayEnabled } from "@/lib/payments";
import { lookupPincode } from "@/lib/states";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in to place your order." }, { status: 401 });
  if (!rateLimit("order:" + user.id, 10, 10 * 60_000)) return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });

  const parsed = createOrderSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { items, addressId, paymentMethod, couponCode } = parsed.data;

  const address = await prisma.address.findFirst({ where: { id: addressId, userId: user.id } });
  if (!address) return NextResponse.json({ error: "Please choose a valid delivery address." }, { status: 400 });
  if (paymentMethod === "COD" && address.pincode.startsWith("9"))
    return NextResponse.json({ error: "Cash on Delivery is not available for this PIN code." }, { status: 400 });
  if (!lookupPincode(address.pincode)) return NextResponse.json({ error: "We don't deliver to this PIN code yet." }, { status: 400 });

  // Prices always come from the database — never trust the client's numbers.
  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) }, isActive: true },
    include: { variants: true },
  });
  const lines: { productId: string; variantId: string | null; variantLabel: string | null; title: string; image: string; price: number; mrp: number; quantity: number }[] = [];
  for (const it of items) {
    const p = products.find((x) => x.id === it.productId);
    if (!p) return NextResponse.json({ error: "Some items in your cart are no longer available." }, { status: 400 });
    let price = p.price;
    let mrp = p.mrp;
    let variantLabel: string | null = null;
    if (p.variants.length) {
      const v = p.variants.find((x) => x.id === it.variantId);
      if (!v) return NextResponse.json({ error: `Please choose a size/colour for "${p.title}".` }, { status: 400 });
      price = v.price ?? p.price;
      mrp = v.mrp ?? (v.price ? Math.max(v.price, p.mrp) : p.mrp);
      variantLabel = [v.color, v.size].filter(Boolean).join(" / ");
      if (v.stock < it.quantity) return NextResponse.json({ error: `Only ${v.stock} left of "${p.title} (${variantLabel})".` }, { status: 400 });
    }
    if (p.stock < it.quantity) return NextResponse.json({ error: p.stock ? `Only ${p.stock} left of "${p.title}".` : `"${p.title}" is out of stock.` }, { status: 400 });
    lines.push({ productId: p.id, variantId: p.variants.length ? it.variantId! : null, variantLabel, title: p.title, image: p.images[0], price, mrp, quantity: it.quantity });
  }

  const itemsTotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  let discount = 0;
  let appliedCoupon: string | null = null;
  if (couponCode) {
    const c = await prisma.coupon.findUnique({ where: { code: couponCode } });
    const r = evaluateCoupon(c, itemsTotal);
    if ("error" in r) return NextResponse.json({ error: r.error }, { status: 400 });
    discount = r.discount;
    appliedCoupon = c!.code;
  }
  const deliveryCharge = deliveryChargeFor(itemsTotal);
  const total = Math.max(0, itemsTotal + deliveryCharge - discount);

  const snapshot = { fullName: address.fullName, mobile: address.mobile, pincode: address.pincode, line1: address.line1, line2: address.line2, landmark: address.landmark, city: address.city, state: address.state };

  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      const o = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: user.id,
          status: "PENDING_PAYMENT",
          paymentMethod,
          paymentStatus: "PENDING",
          shippingAddress: snapshot,
          itemsTotal,
          deliveryCharge,
          discount,
          total,
          couponCode: appliedCoupon,
          items: { create: lines },
        },
      });
      await reserveStock(tx, o.id);
      return o;
    });
  } catch (e) {
    if (e instanceof StockError) return NextResponse.json({ error: e.message }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "We couldn't place your order. Please try again." }, { status: 500 });
  }

  if (paymentMethod === "COD") {
    await confirmOrder(order.id);
    return NextResponse.json({ orderId: order.id, payment: { mode: "cod" } });
  }

  const gw = await createGatewayOrder(total, order.orderNumber);
  await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: gw.id } });
  return NextResponse.json({
    orderId: order.id,
    payment: {
      mode: razorpayEnabled ? "razorpay" : "demo",
      gatewayOrderId: gw.id,
      amount: total * 100,
      currency: "INR",
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
      orderNumber: order.orderNumber,
      prefill: { name: user.name, email: user.email, contact: address.mobile },
    },
  });
}
