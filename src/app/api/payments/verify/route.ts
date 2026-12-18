import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { confirmPaymentWithGateway, razorpayEnabled, verifySignature } from "@/lib/payments";
import { confirmOrder } from "@/lib/checkout";

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const order = await prisma.order.findFirst({ where: { id: String(b.orderId || ""), userId: user.id } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status !== "PENDING_PAYMENT") return NextResponse.json({ ok: true, orderId: order.id });

  // Payment failed / dismissed on the gateway.
  if (b.failed) {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
    return NextResponse.json({ error: "Payment failed. No money was deducted — please try again." }, { status: 402 });
  }

  if (razorpayEnabled) {
    const sameOrder = b.razorpay_order_id === order.razorpayOrderId;
    const ok =
      sameOrder &&
      (verifySignature(String(b.razorpay_order_id), String(b.razorpay_payment_id), String(b.razorpay_signature)) ||
        (await confirmPaymentWithGateway(order.razorpayOrderId!, String(b.razorpay_payment_id), order.total)));
    if (!ok) {
      await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
      return NextResponse.json({ error: "Payment verification failed. If money was deducted it will be refunded automatically." }, { status: 400 });
    }
    await confirmOrder(order.id, { paymentId: String(b.razorpay_payment_id) });
    return NextResponse.json({ ok: true, orderId: order.id });
  }

  // Demo mode (no Razorpay keys configured): the built-in simulator stands in for the gateway.
  if (!b.demo || b.gatewayOrderId !== order.razorpayOrderId) return NextResponse.json({ error: "Invalid payment." }, { status: 400 });
  await confirmOrder(order.id, { paymentId: `demo_pay_${Date.now()}` });
  return NextResponse.json({ ok: true, orderId: order.id });
}
