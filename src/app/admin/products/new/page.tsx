import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { AdminHeader } from "@/components/admin/ui";

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sort: "asc" }, select: { id: true, name: true, subcategories: true } });
  return (
    <div>
      <AdminHeader title="Add a product" />
      <ProductForm
        categories={categories}
        initial={{ title: "", brand: "", description: "", bullets: ["", "", ""], specs: [["", ""]], images: [], price: 0, mrp: 0, stock: 0, categoryId: "", isFeatured: false, isActive: true, dealEndsAt: "", subcategory: "", sizeLabel: "", deliveryDays: 3, badges: [], variants: [] }}
      />
    </div>
  );
}
