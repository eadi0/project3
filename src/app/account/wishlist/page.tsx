import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { productCardSelect } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { AccountCrumb } from "@/components/account/breadcrumb";
import { EmptyState } from "@/components/ui/states";

export const metadata = { title: "Your Wishlist" };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const s = await getSession();
  const items = await prisma.wishlistItem.findMany({
    where: { userId: s!.user.id, product: { isActive: true } },
    orderBy: { createdAt: "desc" },
    include: { product: { select: productCardSelect } },
  });
  return (
    <div>
      <AccountCrumb items={[["Your Wishlist"]]} />
      <h1 className="mb-1 text-2xl font-medium sm:text-3xl">Your Wishlist</h1>
      <p className="mb-4 text-sm text-gray-600">{items.length} item{items.length !== 1 ? "s" : ""} · Tap the heart to remove an item.</p>
      {items.length ? (
        <ProductGrid products={items.map((i) => i.product)} />
      ) : (
        <EmptyState icon="❤️" title="Your Wishlist is empty" message="Save items you love by tapping the heart icon on any product." action={{ href: "/", label: "Discover products" }} />
      )}
    </div>
  );
}
