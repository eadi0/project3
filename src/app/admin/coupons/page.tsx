import { prisma } from "@/lib/prisma";
import { formatDate, formatINR } from "@/lib/format";
import { AdminHeader, Table } from "@/components/admin/ui";
import { AdminForm, ConfirmButton } from "@/components/admin/admin-form";
import { saveCoupon, toggleCoupon, deleteCoupon } from "../actions";

export const metadata = { title: "Coupons" };
export const dynamic = "force-dynamic";

export default async function AdminCoupons() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <AdminHeader title="Coupons" />
      <section className="card">
        <h2 className="mb-3 font-bold">Create a coupon</h2>
        <AdminForm action={saveCoupon} submitLabel="Create coupon" reset className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className="label" htmlFor="c-code">Code</label><input id="c-code" name="code" className="input uppercase" placeholder="SAVE10" required /></div>
          <div><label className="label" htmlFor="c-type">Type</label><select id="c-type" name="type" className="input"><option value="PERCENT">Percentage (%)</option><option value="FLAT">Flat amount (₹)</option></select></div>
          <div><label className="label" htmlFor="c-value">Value</label><input id="c-value" name="value" type="number" min={1} className="input" required /></div>
          <div><label className="label" htmlFor="c-min">Minimum order (₹)</label><input id="c-min" name="minOrder" type="number" min={0} defaultValue={0} className="input" /></div>
          <div><label className="label" htmlFor="c-max">Max discount (₹, optional)</label><input id="c-max" name="maxDiscount" type="number" min={1} className="input" /></div>
          <div><label className="label" htmlFor="c-limit">Usage limit (optional)</label><input id="c-limit" name="usageLimit" type="number" min={1} className="input" /></div>
          <div><label className="label" htmlFor="c-exp">Expires at (optional)</label><input id="c-exp" name="expiresAt" type="datetime-local" className="input" /></div>
          <div><label className="label" htmlFor="c-desc">Description</label><input id="c-desc" name="description" className="input" placeholder="Shown to customers" /></div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2 lg:col-span-4"><input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 accent-link" /> Active</label>
        </AdminForm>
      </section>
      <Table head={["Code", "Discount", "Min. order", "Used", "Expires", "Status", ""]} empty={!coupons.length}>
        {coupons.map((c) => (
          <tr key={c.id} className="hover:bg-gray-50">
            <td className="px-3 py-2"><b className="font-mono">{c.code}</b><span className="block text-xs text-gray-500">{c.description}</span></td>
            <td className="px-3 py-2">{c.type === "PERCENT" ? `${c.value}%` : formatINR(c.value)}{c.maxDiscount ? ` (max ${formatINR(c.maxDiscount)})` : ""}</td>
            <td className="px-3 py-2">{formatINR(c.minOrder)}</td>
            <td className="px-3 py-2">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
            <td className="px-3 py-2">{c.expiresAt ? formatDate(c.expiresAt) : "Never"}</td>
            <td className="px-3 py-2">{c.isActive ? <span className="text-success">Active</span> : <span className="text-gray-500">Paused</span>}</td>
            <td className="whitespace-nowrap px-3 py-2 text-right">
              <form action={toggleCoupon} className="inline"><input type="hidden" name="id" value={c.id} /><button className="link mr-3">{c.isActive ? "Pause" : "Activate"}</button></form>
              <form action={deleteCoupon} className="inline"><input type="hidden" name="id" value={c.id} /><ConfirmButton message={`Delete coupon ${c.code}?`}>Delete</ConfirmButton></form>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
