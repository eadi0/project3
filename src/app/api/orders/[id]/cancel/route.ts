import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { addEvent, CANCELLABLE, releaseStock } from "@/lib/orders";
import { refundPayment } from "@/lib/payments";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { id } = await params;
  const { reason } = await req.json().catch(() => ({}));
  const order = await prisma.order.findFirst({ where: { id, userId: user.id } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (!CANCELLABLE.includes(order.status)) return NextResponse.json({ error: "This order can no longer be cancelled because it has already shipped." }, { status: 400 });
  const paid = order.paymentStatus === "PAID";
  if (paid) {
    const r = await refundPayment(order.razorpayPaymentId, order.total);
    if (!r.ok) return NextResponse.json({ error: "We couldn't process the refund right now. Please try again or contact support." }, { status: 502 });
  }
  await prisma.$transaction(async (tx) => {
    await releaseStock(tx, id);
    await tx.order.update({
      where: { id },
      data: { status: "CANCELLED", returnReason: String(reason || "").slice(0, 200) || null, ...(paid ? { paymentStatus: "REFUNDED", refundAmount: order.total } : {}) },
    });
    await addEvent(tx, id, "CANCELLED", paid ? `Cancelled by customer. Refund of ₹${order.total.toLocaleString("en-IN")} initiated.` : "Cancelled by customer");
  });
  return NextResponse.json({ ok: true });
}
