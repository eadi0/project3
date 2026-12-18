import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { createGatewayOrder, razorpayEnabled } from "@/lib/payments";

// Retry payment for an order still awaiting payment.
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { id } = await params;
  const order = await prisma.order.findFirst({ where: { id, userId: user.id }, include: { user: true } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.status !== "PENDING_PAYMENT" || order.paymentMethod === "COD") return NextResponse.json({ error: "This order doesn't need payment." }, { status: 400 });
  const gw = await createGatewayOrder(order.total, order.orderNumber);
  await prisma.order.update({ where: { id }, data: { razorpayOrderId: gw.id, paymentStatus: "PENDING" } });
  const a = order.shippingAddress as Record<string, string>;
  return NextResponse.json({
    orderId: order.id,
    payment: { mode: razorpayEnabled ? "razorpay" : "demo", gatewayOrderId: gw.id, amount: order.total * 100, currency: "INR", key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID, orderNumber: order.orderNumber, prefill: { name: order.user.name, email: order.user.email, contact: a.mobile } },
  });
}
