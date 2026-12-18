import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatDate, formatINR } from "@/lib/format";
import { ProductImg } from "@/components/ui/product-img";
import { StatusBadge } from "@/components/account/status-badge";
import { AccountCrumb } from "@/components/account/breadcrumb";
import { EmptyState } from "@/components/ui/states";
import type { OrderStatus } from "@prisma/client";

export const metadata = { title: "Your Orders" };

const TABS: Record<string, { label: string; statuses?: OrderStatus[] }> = {
  all: { label: "Orders" },
  open: { label: "Not yet shipped", statuses: ["PENDING_PAYMENT", "ORDERED", "PACKED"] },
  transit: { label: "In transit", statuses: ["SHIPPED", "OUT_FOR_DELIVERY"] },
  cancelled: { label: "Cancelled orders", statuses: ["CANCELLED"] },
  returns: { label: "Returns", statuses: ["RETURN_REQUESTED", "RETURNED"] },
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const s = await getSession();
  const tab = (await searchParams).tab ?? "all";
  const t = TABS[tab] ?? TABS.all;
  const orders = await prisma.order.findMany({
    where: { userId: s!.user.id, ...(t.statuses ? { status: { in: t.statuses } } : {}) },
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 50,
  });
  return (
    <div>
      <AccountCrumb items={[["Your Orders"]]} />
      <h1 className="mb-3 text-2xl font-medium sm:text-3xl">Your Orders</h1>
      <nav className="no-scrollbar mb-4 flex gap-4 overflow-x-auto border-b text-sm" aria-label="Order filters">
        {Object.entries(TABS).map(([k, v]) => (
          <Link key={k} href={`/account/orders?tab=${k}`} aria-current={k === tab ? "page" : undefined} className={`shrink-0 whitespace-nowrap border-b-2 pb-2 ${k === tab ? "border-accent font-bold" : "border-transparent text-link"}`}>
            {v.label}
          </Link>
        ))}
      </nav>
      {!orders.length ? (
        <EmptyState icon="📦" title="No orders here yet" message="When you place an order, it will appear here so you can track it." action={{ href: "/", label: "Start shopping" }} />
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="overflow-hidden rounded-lg border border-gray-300 bg-white">
              <div className="grid grid-cols-2 gap-2 bg-gray-100 px-4 py-3 text-xs text-gray-600 sm:grid-cols-4">
                <div><p className="uppercase">Order placed</p><p className="text-sm text-gray-900">{formatDate(o.createdAt)}</p></div>
                <div><p className="uppercase">Total</p><p className="text-sm text-gray-900">{formatINR(o.total)}</p></div>
                <div className="hidden sm:block"><p className="uppercase">Ship to</p><p className="text-sm text-gray-900">{(o.shippingAddress as Record<string, string>).fullName}</p></div>
                <div className="col-span-2 sm:col-span-1 sm:text-right"><p className="uppercase">Order # {o.orderNumber}</p>
                  <Link href={`/account/orders/${o.id}`} className="link text-sm">View order details</Link>
                  {" · "}<a href={`/api/orders/${o.id}/invoice`} className="link text-sm">Invoice</a>
                </div>
              </div>
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:justify-between">
                <div className="space-y-3">
                  <StatusBadge status={o.status} />
                  {o.items.map((i) => (
                    <div key={i.id} className="flex gap-3">
                      <div className="relative h-16 w-16 shrink-0"><ProductImg src={i.image} alt={i.title} sizes="64px" /></div>
                      <div className="text-sm"><p className="line-clamp-2 text-link">{i.title}</p>{i.variantLabel && <p className="text-xs text-gray-600">{i.variantLabel}</p>}<p className="text-xs text-gray-600">Qty {i.quantity} · {formatINR(i.price)}</p></div>
                    </div>
                  ))}
                </div>
                <div className="flex shrink-0 flex-col gap-2 sm:w-52">
                  <Link href={`/account/orders/${o.id}`} className="btn-yellow">{o.status === "PENDING_PAYMENT" ? "Complete payment" : ["CANCELLED", "RETURNED"].includes(o.status) ? "View order" : "Track package"}</Link>
                  <Link href={`/account/orders/${o.id}#actions`} className="btn-secondary">Manage order</Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
