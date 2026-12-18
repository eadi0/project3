import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { CANCELLABLE } from "@/lib/orders";
import { formatDate, formatINR } from "@/lib/format";
import { ProductImg } from "@/components/ui/product-img";
import { StatusBadge } from "@/components/account/status-badge";
import { OrderTimeline } from "@/components/account/order-timeline";
import { OrderActions } from "@/components/account/order-actions";
import { AccountCrumb } from "@/components/account/breadcrumb";

export const metadata = { title: "Order details" };
const RETURN_DAYS = 7;

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  const { id } = await params;
  const o = await prisma.order.findFirst({
    where: { id, userId: s!.user.id },
    include: { items: { include: { product: { select: { slug: true } } } }, events: { orderBy: { createdAt: "asc" } } },
  });
  if (!o) notFound();
  const a = o.shippingAddress as Record<string, string>;
  const deliveredAt = o.events.find((e) => e.status === "DELIVERED")?.createdAt;
  const canReturn = o.status === "DELIVERED" && !!deliveredAt && Date.now() - deliveredAt.getTime() < RETURN_DAYS * 86400_000;

  return (
    <div className="space-y-4">
      <AccountCrumb items={[["Your Orders", "/account/orders"], ["Order details"]]} />
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-medium sm:text-3xl">Order details</h1>
          <p className="text-sm text-gray-600">Ordered on {formatDate(o.createdAt)} · Order # {o.orderNumber}</p>
        </div>
        <StatusBadge status={o.status} />
      </div>

      {o.status === "PENDING_PAYMENT" && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
          {o.paymentStatus === "FAILED" ? "Your last payment attempt failed." : "We haven't received payment for this order yet."} Complete payment to confirm your order, or cancel it to release the items.
        </p>
      )}

      <section className="rounded-lg border border-gray-300 bg-white p-4" aria-label="Tracking">
        <h2 className="mb-4 text-lg font-bold">Track your package</h2>
        <OrderTimeline status={o.status} events={o.events} />
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-lg border border-gray-300 bg-white p-4 text-sm">
          <h2 className="mb-2 font-bold">Shipping address</h2>
          <p>{a.fullName}<br />{a.line1}{a.line2 && <><br />{a.line2}</>}{a.landmark && <><br />{a.landmark}</>}<br />{a.city}, {a.state} {a.pincode}<br />Phone: {a.mobile}</p>
        </section>
        <section className="rounded-lg border border-gray-300 bg-white p-4 text-sm">
          <h2 className="mb-2 font-bold">Payment</h2>
          <p>{o.paymentMethod === "COD" ? "Cash on Delivery" : o.paymentMethod === "NETBANKING" ? "Net Banking" : o.paymentMethod}</p>
          <p className="text-gray-600">Status: {o.paymentStatus === "PAID" ? "Paid" : o.paymentStatus === "REFUNDED" ? `Refunded${o.refundAmount ? ` (${formatINR(o.refundAmount)})` : ""}` : o.paymentStatus === "FAILED" ? "Failed" : o.paymentMethod === "COD" ? "Pay on delivery" : "Pending"}</p>
          <dl className="mt-3 space-y-1">
            <div className="flex justify-between"><dt>Items</dt><dd>{formatINR(o.itemsTotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{o.deliveryCharge ? formatINR(o.deliveryCharge) : "FREE"}</dd></div>
            {o.discount > 0 && <div className="flex justify-between text-success"><dt>Discount {o.couponCode && `(${o.couponCode})`}</dt><dd>−{formatINR(o.discount)}</dd></div>}
            <div className="flex justify-between font-bold"><dt>Grand total</dt><dd>{formatINR(o.total)}</dd></div>
          </dl>
        </section>
        <section className="rounded-lg border border-gray-300 bg-white p-4 text-sm">
          <h2 className="mb-2 font-bold">Manage</h2>
          <OrderActions orderId={o.id} canCancel={CANCELLABLE.includes(o.status)} canReturn={canReturn} needsPayment={o.status === "PENDING_PAYMENT" && o.paymentMethod !== "COD"} paymentMethod={o.paymentMethod} />
          {o.returnReason && <p className="mt-2 text-xs text-gray-600">Reason given: {o.returnReason}</p>}
        </section>
      </div>

      <section className="rounded-lg border border-gray-300 bg-white p-4">
        <h2 className="mb-2 font-bold">Items in this order</h2>
        <ul className="divide-y">
          {o.items.map((i) => (
            <li key={i.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 gap-3">
                <div className="relative h-20 w-20 shrink-0"><ProductImg src={i.image} alt={i.title} sizes="80px" /></div>
                <div className="text-sm">
                  <Link href={`/product/${i.product.slug}`} className="link line-clamp-2">{i.title}</Link>
                  {i.variantLabel && <p className="text-xs text-gray-600">{i.variantLabel}</p>}
                  <p>Qty {i.quantity} · <b>{formatINR(i.price * i.quantity)}</b></p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link href={`/product/${i.product.slug}`} className="btn-secondary !py-1 text-xs">Buy it again</Link>
                {o.status === "DELIVERED" && <Link href={`/product/${i.product.slug}#reviews`} className="btn-secondary !py-1 text-xs">Write a review</Link>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
