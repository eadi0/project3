import { prisma } from "./prisma";
import { addEvent } from "./orders";
import { sendOrderConfirmation } from "./email";

/** Moves an order into ORDERED after COD placement or successful online payment. Idempotent. */
export async function confirmOrder(orderId: string, payment?: { paymentId: string }) {
  const order = await prisma.$transaction(async (tx) => {
    const o = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    if (o.status !== "PENDING_PAYMENT") return null; // already confirmed (or cancelled)
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: "ORDERED",
        ...(payment ? { paymentStatus: "PAID", razorpayPaymentId: payment.paymentId } : {}),
      },
      include: { items: true, user: true },
    });
    await addEvent(tx, orderId, "ORDERED", payment ? "Payment received" : "Cash on Delivery order placed");
    if (o.couponCode) await tx.coupon.updateMany({ where: { code: o.couponCode }, data: { usedCount: { increment: 1 } } });
    return updated;
  });
  if (order && order.user.notifyOrderEmail) {
    await sendOrderConfirmation(order.user.email, order.user.name, order);
  }
  return order;
}
