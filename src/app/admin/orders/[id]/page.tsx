import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL, TIMELINE } from "@/lib/orders";
import { formatDate, formatINR } from "@/lib/format";
import { AdminHeader } from "@/components/admin/ui";
import { AdminForm } from "@/components/admin/admin-form";
import { StatusBadge } from "@/components/account/status-badge";
import { ProductImg } from "@/components/ui/product-img";
import { updateOrderStatus, processRefund } from "../../actions";

export const metadata = { title: "Order details" };
export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true, user: true, events: { orderBy: { createdAt: "desc" } } } });
  if (!o) notFound();
  const a = o.shippingAddress as Record<string, string>;
  const closed = ["CANCELLED", "RETURNED", "RETURN_REQUESTED"].includes(o.status);
  const nextIdx = TIMELINE.indexOf(o.status) + 1;

  return (
    <div className="space-y-4">
      <AdminHeader title={`Order ${o.orderNumber}`}>
        <a href={`/api/orders/${o.id}/invoice`} className="btn-secondary">Download invoice</a>
        <Link href="/admin/orders" className="btn-secondary">← All orders</Link>
      </AdminHeader>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card text-sm">
          <h2 className="mb-2 font-bold">Summary</h2>
          <p>Status: <StatusBadge status={o.status} /></p>
          <p className="mt-1">Placed: {formatDate(o.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</p>
          <p>Payment: {o.paymentMethod} · <b>{o.paymentStatus}</b></p>
          {o.razorpayPaymentId && <p className="break-all text-xs text-gray-500">Gateway payment ID: {o.razorpayPaymentId}</p>}
          {o.refundAmount && <p className="text-success">Refunded: {formatINR(o.refundAmount)}</p>}
          {o.returnReason && <p className="mt-1 text-xs">Customer reason: <i>{o.returnReason}</i></p>}
          <dl className="mt-3 space-y-1 border-t pt-2">
            <div className="flex justify-between"><dt>Items</dt><dd>{formatINR(o.itemsTotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{formatINR(o.deliveryCharge)}</dd></div>
            <div className="flex justify-between"><dt>Discount {o.couponCode && `(${o.couponCode})`}</dt><dd>−{formatINR(o.discount)}</dd></div>
            <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatINR(o.total)}</dd></div>
          </dl>
        </section>
        <section className="card text-sm">
          <h2 className="mb-2 font-bold">Customer &amp; shipping</h2>
          <p><b>{o.user.name}</b> · {o.user.email}</p>
          <p className="mt-2">{a.fullName}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} {a.pincode}<br />📞 {a.mobile}</p>
        </section>
        <section className="card space-y-4 text-sm">
          <h2 className="font-bold">Actions</h2>
          {o.status === "RETURN_REQUESTED" ? (
            <div className="space-y-3">
              <AdminForm action={processRefund} submitLabel="Approve return & refund">
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="decision" value="approve" />
                <label className="label" htmlFor="amount">Refund amount (₹)</label>
                <input id="amount" name="amount" type="number" min={1} max={o.total} defaultValue={o.total} className="input" />
              </AdminForm>
              <AdminForm action={processRefund} submitLabel="Decline return" danger>
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="decision" value="reject" />
              </AdminForm>
            </div>
          ) : closed ? (
            <p className="text-gray-600">This order is closed.</p>
          ) : (
            <AdminForm action={updateOrderStatus} submitLabel="Update status">
              <input type="hidden" name="id" value={o.id} />
              <label className="label" htmlFor="status">New status</label>
              <select id="status" name="status" className="input" defaultValue={o.status === "PENDING_PAYMENT" ? "CANCELLED" : TIMELINE[Math.min(nextIdx, TIMELINE.length - 1)]}>
                {o.status !== "PENDING_PAYMENT" && TIMELINE.map((s) => <option key={s} value={s} disabled={s === o.status}>{STATUS_LABEL[s]}</option>)}
                <option value="CANCELLED">Cancel order{o.paymentStatus === "PAID" ? " (full refund)" : ""}</option>
              </select>
              <label className="label" htmlFor="note">Note (optional, shown on the timeline)</label>
              <input id="note" name="note" className="input" placeholder="e.g. Shipped via BlueDart, AWB 1234" maxLength={200} />
            </AdminForm>
          )}
        </section>
      </div>
      <section className="card">
        <h2 className="mb-2 font-bold">Items</h2>
        <ul className="divide-y">
          {o.items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 py-2 text-sm">
              <div className="relative h-12 w-12 shrink-0"><ProductImg src={i.image} alt="" sizes="48px" /></div>
              <div className="flex-1"><Link href={`/admin/products/${i.productId}`} className="link line-clamp-1">{i.title}</Link>{i.variantLabel && <span className="text-xs text-gray-500">{i.variantLabel}</span>}</div>
              <span>{i.quantity} × {formatINR(i.price)}</span>
              <b>{formatINR(i.quantity * i.price)}</b>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2 className="mb-2 font-bold">History</h2>
        <ol className="space-y-2 border-l-2 pl-4 text-sm">
          {o.events.map((e) => (
            <li key={e.id}><b>{STATUS_LABEL[e.status]}</b> <span className="text-gray-500">— {formatDate(e.createdAt, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>{e.note && <p className="text-xs text-gray-600">{e.note}</p>}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
