import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/format";
import { AdminHeader, Table } from "@/components/admin/ui";
import { ProductImg } from "@/components/ui/product-img";
import { Pagination } from "@/components/listing/pagination";
import { DeleteProductButton } from "@/components/admin/delete-product-button";

export const metadata = { title: "Products" };
export const dynamic = "force-dynamic";
const PER = 20;

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; page?: string; stock?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.ProductWhereInput = {
    ...(sp.q ? { OR: [{ title: { contains: sp.q, mode: "insensitive" } }, { brand: { contains: sp.q, mode: "insensitive" } }] } : {}),
    ...(sp.category ? { categoryId: sp.category } : {}),
    ...(sp.stock === "low" ? { stock: { lte: 5 } } : {}),
  };
  const [total, products, categories] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { category: true, _count: { select: { variants: true } } } }),
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
  ]);
  const params: Record<string, string> = {};
  for (const k of ["q", "category", "stock"] as const) if (sp[k]) params[k] = sp[k]!;

  return (
    <div>
      <AdminHeader title={`Products (${total})`}>
        <Link href="/admin/products/new" className="btn-primary">+ Add product</Link>
      </AdminHeader>
      <form className="mb-3 flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={sp.q} placeholder="Search title or brand" className="input max-w-xs" aria-label="Search products" />
        <select name="category" defaultValue={sp.category ?? ""} className="input max-w-[200px]" aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select name="stock" defaultValue={sp.stock ?? ""} className="input max-w-[160px]" aria-label="Stock">
          <option value="">Any stock</option>
          <option value="low">Low stock (≤5)</option>
        </select>
        <button className="btn-secondary">Filter</button>
      </form>
      <Table head={["", "Product", "Category", "Price", "MRP", "Stock", "Status", ""]} empty={!products.length}>
        {products.map((p) => (
          <tr key={p.id} className="hover:bg-gray-50">
            <td className="px-3 py-2"><div className="relative h-12 w-12"><ProductImg src={p.images[0]} alt="" sizes="48px" /></div></td>
            <td className="max-w-xs px-3 py-2">
              <Link href={`/admin/products/${p.id}`} className="link line-clamp-2">{p.title}</Link>
              <span className="text-xs text-gray-500">{p.brand}{p._count.variants ? ` · ${p._count.variants} variants` : ""}</span>
            </td>
            <td className="px-3 py-2">{p.category.name}</td>
            <td className="px-3 py-2 font-medium">{formatINR(p.price)}</td>
            <td className="px-3 py-2 text-gray-500">{formatINR(p.mrp)} <span className="text-xs text-deal">({p.discount}%)</span></td>
            <td className={`px-3 py-2 font-bold ${p.stock === 0 ? "text-red-600" : p.stock <= 5 ? "text-amber-600" : ""}`}>{p.stock}</td>
            <td className="px-3 py-2">{p.isActive ? <span className="text-success">Active</span> : <span className="text-gray-500">Hidden</span>}</td>
            <td className="whitespace-nowrap px-3 py-2 text-right">
              <Link href={`/admin/products/${p.id}`} className="link mr-3">Edit</Link>
              <DeleteProductButton id={p.id} title={p.title} />
            </td>
          </tr>
        ))}
      </Table>
      <Pagination page={page} pages={Math.ceil(total / PER)} basePath="/admin/products" params={params} />
    </div>
  );
}
