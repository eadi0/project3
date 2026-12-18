import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { AdminHeader } from "@/components/admin/ui";
import { DeleteProductButton } from "@/components/admin/delete-product-button";

export const metadata = { title: "Edit product" };

const toLocal = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { variants: { orderBy: { id: "asc" } } } }),
    prisma.category.findMany({ orderBy: { sort: "asc" }, select: { id: true, name: true, subcategories: true } }),
  ]);
  if (!p) notFound();
  return (
    <div>
      <AdminHeader title="Edit product">
        <Link href={`/product/${p.slug}`} className="btn-secondary" target="_blank">View in store ↗</Link>
        <span className="btn-secondary"><DeleteProductButton id={p.id} title={p.title} redirectTo="/admin/products" /></span>
      </AdminHeader>
      <ProductForm
        categories={categories}
        initial={{
          id: p.id,
          title: p.title,
          brand: p.brand,
          description: p.description,
          bullets: p.bullets,
          specs: Object.entries((p.specs ?? {}) as Record<string, string>),
          images: p.images,
          price: p.price,
          mrp: p.mrp,
          stock: p.stock,
          categoryId: p.categoryId,
          isFeatured: p.isFeatured,
          isActive: p.isActive,
          dealEndsAt: p.dealEndsAt ? toLocal(p.dealEndsAt) : "",
          subcategory: p.subcategory ?? "",
          sizeLabel: p.sizeLabel ?? "",
          deliveryDays: p.deliveryDays,
          badges: p.badges,
          variants: p.variants.map((v) => ({ id: v.id, color: v.color ?? "", size: v.size ?? "", stock: v.stock, price: v.price, mrp: v.mrp })),
        }}
      />
    </div>
  );
}
