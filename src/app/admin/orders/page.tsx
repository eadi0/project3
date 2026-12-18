import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL } from "@/lib/orders";
import { formatDate, formatINR } from "@/lib/format";
import { AdminHeader, Table } from "@/components/admin/ui";
import { StatusBadge } from "@/components/account/status-badge";
import { Pagination } from "@/components/listing/pagination";

export const metadata = { title: "Orders" };
export const dynamic = "force-dynamic";
const PER = 25;

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const status = sp.status && sp.status in STATUS_LABEL ? (sp.status as OrderStatus) : undefined;
  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(sp.q ? { OR: [{ orderNumber: { contains: sp.q, mode: "insensitive" } }, { user: { email: { contains: sp.q, mode: "insensitive" } } }, { user: { name: { contains: sp.q, mode: "insensitive" } } }] } : {}),
  };
  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { user: { select: { name: true, email: true } }, _count: { select: { items: true } } } }),
  ]);
  const params: Record<string, string> = {};
  if (status) params.status = status;
  if (sp.q) params.q = sp.q;
  return (
    <div>
      <AdminHeader title={`Orders (${total})`} />
      <form className="mb-3 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={sp.q} placeholder="Order #, customer name or email" className="input max-w-xs" aria-label="Search orders" />
        <select name="status" defaultValue={status ?? ""} className="input max-w-[220px]" aria-label="Status">
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn-secondary">Filter</button>
      </form>
      <Table head={["Order", "Customer", "Date", "Items", "Total", "Payment", "Status"]} empty={!orders.length}>
        {orders.map((o) => (
          <tr key={o.id} className="hover:bg-gray-50">
            <td className="px-3 py-2"><Link className="link" href={`/admin/orders/${o.id}`}>{o.orderNumber}</Link></td>
            <td className="px-3 py-2">{o.user.name}<span className="block text-xs text-gray-500">{o.user.email}</span></td>
            <td className="px-3 py-2">{formatDate(o.createdAt)}</td>
            <td className="px-3 py-2">{o._count.items}</td>
            <td className="px-3 py-2 font-medium">{formatINR(o.total)}</td>
            <td className="px-3 py-2 text-xs">{o.paymentMethod}<br />{o.paymentStatus}</td>
            <td className="px-3 py-2"><StatusBadge status={o.status} /></td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} pages={Math.ceil(total / PER)} basePath="/admin/orders" params={params} />
    </div>
  );
}
