import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { AdminHeader, Stat, Table } from "@/components/admin/ui";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatusBadge } from "@/components/account/status-badge";

export const dynamic = "force-dynamic";
const COUNTED = { notIn: ["CANCELLED", "PENDING_PAYMENT", "RETURNED"] as ("CANCELLED" | "PENDING_PAYMENT" | "RETURNED")[] };

export default async function AdminOverview() {
  const since = new Date(Date.now() - 13 * 86400_000);
  since.setHours(0, 0, 0, 0);
  const [agg, orderCount, users, lowStock, recent, daily, pendingReturns] = await Promise.all([
    prisma.order.aggregate({ where: { status: COUNTED }, _sum: { total: true }, _count: { _all: true } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.product.findMany({ where: { stock: { lte: 5 }, isActive: true }, orderBy: { stock: "asc" }, take: 10, select: { id: true, title: true, stock: true, brand: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: { select: { name: true } } } }),
    prisma.order.findMany({ where: { status: COUNTED, createdAt: { gte: since } }, select: { total: true, createdAt: true } }),
    prisma.order.count({ where: { status: "RETURN_REQUESTED" } }),
  ]);
  const chart = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(since.getTime() + i * 86400_000);
    const key = d.toDateString();
    return { label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), value: daily.filter((o) => o.createdAt.toDateString() === key).reduce((s, o) => s + o.total, 0) };
  });
  const revenue = agg._sum.total ?? 0;
  const last14 = chart.reduce((s, d) => s + d.value, 0);

  return (
    <div className="space-y-4">
      <AdminHeader title="Overview" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon="💰" label="Total sales" value={formatINR(revenue)} sub="Excludes cancelled & refunded" />
        <Stat icon="🧾" label="Orders" value={orderCount.toLocaleString("en-IN")} sub={`${agg._count._all} confirmed`} />
        <Stat icon="📈" label="Avg. order value" value={formatINR(agg._count._all ? revenue / agg._count._all : 0)} />
        <Stat icon="👥" label="Customers" value={users.toLocaleString("en-IN")} />
      </div>
      {pendingReturns > 0 && (
        <Link href="/admin/orders?status=RETURN_REQUESTED" className="block rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          ↩️ {pendingReturns} return request{pendingReturns > 1 ? "s" : ""} waiting for a refund decision →
        </Link>
      )}
      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <section className="rounded-lg bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="font-bold">Revenue — last 14 days</h2>
            <span className="text-sm text-gray-600">{formatINR(last14)}</span>
          </div>
          <RevenueChart data={chart} />
        </section>
        <section className="rounded-lg bg-white p-4 shadow-sm">
          <h2 className="mb-2 font-bold">⚠️ Low-stock alerts</h2>
          {lowStock.length ? (
            <ul className="divide-y text-sm">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                  <Link href={`/admin/products/${p.id}`} className="link line-clamp-1">{p.title}</Link>
                  <span className={`shrink-0 rounded px-2 py-0.5 text-xs font-bold ${p.stock === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-600">All products are well stocked.</p>
          )}
        </section>
      </div>
      <section>
        <div className="mb-2 flex items-baseline justify-between"><h2 className="font-bold">Recent orders</h2><Link href="/admin/orders" className="link text-sm">View all</Link></div>
        <Table head={["Order", "Customer", "Date", "Total", "Payment", "Status"]} empty={!recent.length}>
          {recent.map((o) => (
            <tr key={o.id} className="hover:bg-gray-50">
              <td className="px-3 py-2"><Link href={`/admin/orders/${o.id}`} className="link">{o.orderNumber}</Link></td>
              <td className="px-3 py-2">{o.user.name}</td>
              <td className="px-3 py-2">{formatDate(o.createdAt)}</td>
              <td className="px-3 py-2 font-medium">{formatINR(o.total)}</td>
              <td className="px-3 py-2">{o.paymentMethod} · {o.paymentStatus}</td>
              <td className="px-3 py-2"><StatusBadge status={o.status} /></td>
            </tr>
          ))}
        </Table>
      </section>
    </div>
  );
}
