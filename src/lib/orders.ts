import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  ORDERED: "Ordered",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return requested",
  RETURNED: "Returned & refunded",
};

export const TIMELINE: OrderStatus[] = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

export const CANCELLABLE: OrderStatus[] = ["PENDING_PAYMENT", "ORDERED", "PACKED"];

export function generateOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `DK-${ymd}-${Math.floor(100000 + Math.random() * 900000)}`;
}

/** Atomically decrements stock for every item; throws a friendly error if anything is out of stock. */
export async function reserveStock(tx: Prisma.TransactionClient, orderId: string) {
  const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  if (order.stockReserved) return;
  for (const item of order.items) {
    const res = await tx.product.updateMany({
      where: { id: item.productId, stock: { gte: item.quantity } },
      data: { stock: { decrement: item.quantity }, salesCount: { increment: item.quantity } },
    });
    if (res.count === 0) throw new StockError(`Sorry, "${item.title}" is out of stock in the quantity you selected.`);
    if (item.variantId) {
      const v = await tx.variant.updateMany({
        where: { id: item.variantId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (v.count === 0) throw new StockError(`Sorry, "${item.title} (${item.variantLabel})" is out of stock.`);
    }
  }
  await tx.order.update({ where: { id: orderId }, data: { stockReserved: true } });
}

export async function releaseStock(tx: Prisma.TransactionClient, orderId: string) {
  const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  if (!order.stockReserved) return;
  for (const item of order.items) {
    await tx.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity }, salesCount: { decrement: item.quantity } },
    });
    if (item.variantId) {
      await tx.variant.updateMany({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
    }
  }
  await tx.order.update({ where: { id: orderId }, data: { stockReserved: false } });
}

export class StockError extends Error {}

export async function addEvent(tx: Prisma.TransactionClient | typeof prisma, orderId: string, status: OrderStatus, note?: string) {
  await tx.orderEvent.create({ data: { orderId, status, note } });
}
