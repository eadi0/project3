import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCategories, productRow } from "@/lib/catalog";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { ProductRow } from "@/components/product/product-row";
import { RecentlyViewed } from "@/components/home/recently-viewed";
import { ProductImg } from "@/components/ui/product-img";
import { Countdown } from "@/components/ui/countdown";
import { formatINR, TAGLINE } from "@/lib/format";

export const revalidate = 120;

function StoreUnavailable() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center" role="alert">
      <div className="text-6xl" aria-hidden>🛍️</div>
      <h1 className="mt-4 text-2xl font-bold">Dukan is getting ready</h1>
      <p className="mt-2 text-sm text-gray-600">We can&apos;t load the store right now. Please refresh in a moment.</p>
      <Link href="/" className="btn-primary mt-6">Refresh</Link>
    </div>
  );
}

// One row per major category on the home page.
const CATEGORY_ROWS: { title: string; slugs: string[] }[] = [
  { title: "Top Picks in Electronics", slugs: ["electronics"] },
  { title: "Trending in Fashion", slugs: ["womens-fashion", "mens-fashion"] },
  { title: "Latest Mobiles & Accessories", slugs: ["mobiles-accessories"] },
  { title: "Grocery Essentials", slugs: ["grocery-gourmet"] },
  { title: "Home & Kitchen Favourites", slugs: ["home-kitchen"] },
  { title: "Big Savings on Appliances", slugs: ["appliances"] },
  { title: "Furnish Your Home", slugs: ["furniture-decor"] },
  { title: "Beauty Must-Haves", slugs: ["beauty-personal-care"] },
  { title: "Gaming & Computer Gear", slugs: ["computers-gaming"] },
  { title: "Books to Read This Month", slugs: ["books"] },
  { title: "Toys Kids Love", slugs: ["toys-games", "kids-baby"] },
  { title: "Get Fit, Stay Active", slugs: ["health-fitness", "sports-outdoors"] },
];

export default async function HomePage() {
  const data = await Promise.all([
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { sort: "asc" } }),
    getCategories(),
    productRow({ dealEndsAt: { gt: new Date() } }, [{ dealEndsAt: "asc" }], 16),
    productRow({}, [{ salesCount: "desc" }], 14),
    productRow({ OR: [{ isFeatured: true }, { rating: { gte: 4.5 } }] }, [{ rating: "desc" }, { reviewCount: "desc" }], 14),
    Promise.all(CATEGORY_ROWS.map((r) => productRow({ category: { slug: { in: r.slugs } } }, [{ isFeatured: "desc" }, { salesCount: "desc" }], 12))),
  ]).catch((e) => {
    // Lets the site build and show a friendly page when the database isn't configured or is down.
    console.error("Home page: database unavailable", e);
    return null;
  });
  if (!data) return <StoreUnavailable />;
  const [banners, categories, deals, bestSellers, recommended, categoryRows] = data;
  const rows = CATEGORY_ROWS.map((r, i) => ({ ...r, products: categoryRows[i] })).filter((r) => r.products.length);
  const soonest = deals[0]?.dealEndsAt;

  return (
    <div className="mx-auto max-w-[1500px]">
      <HeroCarousel banners={banners} tagline={TAGLINE} />

      <div className="relative z-10 space-y-5 px-2 pb-6 sm:px-4 lg:-mt-24">
        <section aria-labelledby="cat-heading" className="rounded-lg bg-white p-4 shadow-sm">
          <h2 id="cat-heading" className="mb-3 text-xl font-bold">Shop by Category</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
            {categories.map((c) => (
              <Link key={c.id} href={`/category/${c.slug}`} className="group flex flex-col items-center rounded-lg p-2 text-center hover:bg-accent-soft">
                <div className="relative mb-2 aspect-square w-full max-w-[96px] overflow-hidden rounded-full bg-gray-50 ring-1 ring-gray-200 group-hover:ring-accent">
                  <ProductImg src={c.image ?? ""} alt="" sizes="96px" />
                </div>
                <span className="text-xs font-medium leading-tight text-gray-900 sm:text-sm">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <ProductRow
          title="Today's Deals"
          href="/deals"
          products={deals}
          subtitle={soonest ? <span className="text-sm">Next deal ends: <Countdown endsAt={soonest} compact /></span> : null}
        />

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { t: "Up to 60% off | Electronics", h: "/category/electronics?discount=40", e: "🎧", c: "from-blue-100 to-blue-50" },
            { t: "Women's fashion under ₹999", h: "/category/womens-fashion?maxPrice=999", e: "👗", c: "from-pink-100 to-pink-50" },
            { t: "Appliances with free installation", h: "/category/appliances", e: "🧊", c: "from-sky-100 to-sky-50" },
            { t: `Groceries — FREE delivery over ${formatINR(499)}`, h: "/category/grocery-gourmet", e: "🛒", c: "from-lime-100 to-lime-50" },
          ].map((x) => (
            <Link key={x.t} href={x.h} className={`flex items-center justify-between rounded-lg bg-gradient-to-br ${x.c} p-5 shadow-sm hover:shadow-md`}>
              <span className="text-lg font-bold text-gray-900">{x.t}<span className="mt-1 block text-sm font-normal text-link">Shop now ›</span></span>
              <span className="text-5xl" aria-hidden>{x.e}</span>
            </Link>
          ))}
        </section>

        <ProductRow title="Best Sellers" href="/best-sellers" products={bestSellers} />
        {rows.slice(0, 4).map((r) => (
          <ProductRow key={r.title} title={r.title} href={`/category/${r.slugs[0]}`} products={r.products} />
        ))}
        <ProductRow title="Recommended for You" href="/search?sort=rating" products={recommended} />
        {rows.slice(4).map((r) => (
          <ProductRow key={r.title} title={r.title} href={`/category/${r.slugs[0]}`} products={r.products} />
        ))}
        <RecentlyViewed />
      </div>
    </div>
  );
}
