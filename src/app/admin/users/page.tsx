import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { AdminHeader, Table } from "@/components/admin/ui";
import { setUserRole } from "../actions";

export const metadata = { title: "Users" };
export const dynamic = "force-dynamic";

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requireAdmin();
  const { q } = await searchParams;
  const users = await prisma.user.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { orders: true, reviews: true } } },
  });
  return (
    <div>
      <AdminHeader title={`Users (${users.length})`} />
      <form className="mb-3 flex gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Search name or email" className="input max-w-xs" aria-label="Search users" />
        <button className="btn-secondary">Search</button>
      </form>
      <Table head={["Name", "Email", "Joined", "Orders", "Reviews", "Sign-in", "Role"]} empty={!users.length}>
        {users.map((u) => (
          <tr key={u.id} className="hover:bg-gray-50">
            <td className="px-3 py-2 font-medium">{u.name}</td>
            <td className="px-3 py-2">{u.email}</td>
            <td className="px-3 py-2">{formatDate(u.createdAt)}</td>
            <td className="px-3 py-2">{u._count.orders}</td>
            <td className="px-3 py-2">{u._count.reviews}</td>
            <td className="px-3 py-2 text-xs">{u.passwordHash ? "Email" : "Google"}</td>
            <td className="px-3 py-2">
              {u.id === me?.id ? (
                <span className="rounded bg-accent-soft px-2 py-0.5 text-xs font-bold">ADMIN (you)</span>
              ) : (
                <form action={setUserRole} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={u.id} />
                  <input type="hidden" name="role" value={u.role === "ADMIN" ? "USER" : "ADMIN"} />
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${u.role === "ADMIN" ? "bg-accent-soft" : "bg-gray-100"}`}>{u.role}</span>
                  <button className="link text-xs">{u.role === "ADMIN" ? "Make customer" : "Make admin"}</button>
                </form>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
