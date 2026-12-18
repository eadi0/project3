import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatINR } from "@/lib/format";
import { ProductImg } from "@/components/ui/product-img";

export const metadata = { title: "Order placed", robots: { index: false } };

export default async function ConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/signin");
  const { id } = await params;
  const order = await prisma.order.findFirst({ where: { id, userId: session.user.id }, include: { items: true } });
  if (!order) notFound();
  const a = order.shippingAddress as Record<string, string>;
  const eta = new Date(order.createdAt.getTime() + 4 * 86400_000).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-3 py-6">
      <div className="rounded-lg border-l-4 border-success bg-white p-5 shadow-sm">
        <h1 className="flex items-center gap-2 text-xl font-bold text-success"><span aria-hidden>✅</span> Order placed, thank you!</h1>
        <p className="mt-1 text-sm">A confirmation email has been sent to <b>{session.user.email}</b>.</p>
        <p className="mt-3 text-sm"><b>Order number:</b> #{order.orderNumber}</p>
        <p className="text-sm"><b>Estimated delivery:</b> {eta}</p>
        <p className="text-sm"><b>Payment:</b> {order.paymentMethod === "COD" ? "Cash on Delivery" : `${order.paymentMethod} — ${order.paymentStatus === "PAID" ? "Paid" : order.paymentStatus}`}</p>
        <p className="mt-2 text-sm"><b>Shipping to:</b> {a.fullName}, {a.line1}, {a.city}, {a.state} {a.pincode}</p>
      </div>
      <div className="rounded-lg bg-white p-5 shadow-sm">
        <ul className="divide-y">
          {order.items.map((i) => (
            <li key={i.id} className="flex gap-3 py-3 text-sm">
              <div className="relative h-16 w-16 shrink-0"><ProductImg src={i.image} alt={i.title} sizes="64px" /></div>
              <div className="flex-1"><p className="line-clamp-2">{i.title}</p>{i.variantLabel && <p className="text-xs text-gray-600">{i.variantLabel}</p>}<p>Qty {i.quantity}</p></div>
              <p className="font-bold">{formatINR(i.price * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between"><dt>Items total</dt><dd>{formatINR(order.itemsTotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{order.deliveryCharge ? formatINR(order.deliveryCharge) : "FREE"}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount</dt><dd>−{formatINR(order.discount)}</dd></div>}
          <div className="flex justify-between text-lg font-bold"><dt>Order total</dt><dd>{formatINR(order.total)}</dd></div>
        </dl>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href={`/account/orders/${order.id}`} className="btn-primary">Track your order</Link>
        <Link href="/" className="btn-secondary">Continue shopping</Link>
      </div>
    </div>
  );
}
