import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { productCardSelect } from "@/lib/catalog";
import { Gallery } from "@/components/pdp/gallery";
import { BuyBox } from "@/components/pdp/buy-box";
import { Reviews } from "@/components/pdp/reviews";
import { Questions } from "@/components/pdp/questions";
import { FrequentlyBought } from "@/components/pdp/frequently-bought";
import { ProductRow } from "@/components/product/product-row";
import { RecentlyViewed } from "@/components/home/recently-viewed";
import { Stars } from "@/components/ui/stars";
import { siteUrl } from "@/lib/format";
import { Badges } from "@/components/ui/badges";
import { VegMark } from "@/components/listing/filters";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { category: true, variants: { orderBy: { id: "asc" } } },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return { title: "Product not found" };
  const desc = `${p.title} — ₹${p.price.toLocaleString("en-IN")} (${p.discount}% off). ${p.bullets[0] ?? ""}`.slice(0, 160);
  return {
    title: p.title.length > 60 ? p.title.slice(0, 57) + "…" : p.title,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.title, description: desc, images: p.images[0]?.startsWith("http") ? [p.images[0]] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  const session = await getSession();
  const uid = session?.user?.id;

  const [reviews, breakdownRaw, questions, similar, fbt, delivered, myReview] = await Promise.all([
    prisma.review.findMany({
      where: { productId: p.id, status: "APPROVED" },
      orderBy: [{ helpful: "desc" }, { createdAt: "desc" }],
      take: 20,
      include: { user: { select: { name: true } } },
    }),
    prisma.review.groupBy({ by: ["rating"], where: { productId: p.id, status: "APPROVED" }, _count: { _all: true } }),
    prisma.question.findMany({ where: { productId: p.id }, orderBy: [{ answeredAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }], take: 20 }),
    prisma.product.findMany({ where: { categoryId: p.categoryId, isActive: true, id: { not: p.id } }, orderBy: { rating: "desc" }, take: 12, select: productCardSelect }),
    prisma.product.findMany({
      where: { isActive: true, id: { not: p.id }, categoryId: { not: p.categoryId }, price: { lte: Math.max(p.price, 1500) }, stock: { gt: 0 } },
      orderBy: { salesCount: "desc" },
      take: 2,
      select: { id: true, slug: true, title: true, images: true, price: true, mrp: true, stock: true, variants: { select: { id: true }, take: 1 } },
    }),
    uid ? prisma.orderItem.findFirst({ where: { productId: p.id, order: { userId: uid, status: { in: ["DELIVERED", "RETURN_REQUESTED", "RETURNED"] } } } }) : null,
    uid ? prisma.review.findUnique({ where: { productId_userId: { productId: p.id, userId: uid } } }) : null,
  ]);
  const breakdown = [1, 2, 3, 4, 5].map((s) => breakdownRaw.find((b) => b.rating === s)?._count._all ?? 0);
  const specMap = (p.specs ?? {}) as Record<string, string>;
  const specs = Object.entries(specMap);
  const notes = [
    specMap.Warranty && `🛡️ ${specMap.Warranty}`,
    specMap.Installation && `🔧 ${specMap.Installation}`,
    specMap["Energy Rating"] && specMap["Energy Rating"] !== "Not rated" && `⚡ ${specMap["Energy Rating"]} energy rating`,
  ].filter(Boolean) as string[];
  const buy = { ...p, dealEndsAt: p.dealEndsAt?.toISOString() ?? null, notes, netQuantity: specMap["Net Quantity"] ?? null };
  const diet = specMap.Diet;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    brand: { "@type": "Brand", name: p.brand },
    description: p.description,
    sku: p.id,
    image: p.images.map((i) => (i.startsWith("http") ? i : siteUrl(i))),
    aggregateRating: p.reviewCount ? { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount } : undefined,
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: siteUrl(`/product/${p.slug}`) },
  };

  const thisItem = { id: p.id, slug: p.slug, title: p.title, images: p.images, price: p.price, mrp: p.mrp, stock: p.stock, hasVariants: p.variants.length > 0 };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-[1500px] space-y-8 px-3 py-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-xs text-gray-600">
          <Link href="/" className="hover:underline">Home</Link> ›{" "}
          <Link href={`/category/${p.category.slug}`} className="hover:underline">{p.category.name}</Link> ›{" "}
          {p.subcategory && <><Link href={`/category/${p.category.slug}?sub=${encodeURIComponent(p.subcategory)}`} className="hover:underline">{p.subcategory}</Link> ›{" "}</>}
          <span className="text-gray-900">{p.brand}</span>
        </nav>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]">
          <Gallery images={p.images} title={p.title} />
          <div className="space-y-3">
            <Badges p={p} />
            <h1 className="flex items-start gap-2 text-xl font-medium leading-snug sm:text-2xl">
              {diet && <span className="mt-1.5"><VegMark veg={diet === "Veg" || diet === "Vegan"} size={18} /></span>}
              {p.title}
            </h1>
            {specMap.Author ? (
              <p className="text-sm">
                by <Link href={`/category/books?f_author=${encodeURIComponent(specMap.Author)}`} className="link">{specMap.Author}</Link> <span className="text-gray-500">(Author)</span>
                {specMap.Publisher && <> · <span className="text-gray-700">{specMap.Publisher}</span></>}
                {specMap.Pages && <> · {specMap.Pages} pages</>}
                {specMap.Language && <> · {specMap.Language}</>}
              </p>
            ) : (
              <Link href={`/search?brand=${encodeURIComponent(p.brand)}`} className="link text-sm">Visit the {p.brand} Store</Link>
            )}
            <a href="#reviews" className="flex items-center gap-2 text-sm">
              <span>{p.rating.toFixed(1)}</span>
              <Stars rating={p.rating} size={16} />
              <span className="link">{p.reviewCount.toLocaleString("en-IN")} ratings</span>
              {questions.some((q) => q.answer) && <span className="text-gray-500">| {questions.filter((q) => q.answer).length} answered questions</span>}
            </a>
            {p.salesCount > 100 && <p className="text-sm text-gray-700"><b>{Math.floor(p.salesCount / 100) * 100}+ bought</b> in past month</p>}
            <hr />
            <div className="lg:hidden">
              <BuyBox p={buy} />
              <hr className="mt-4" />
            </div>
            <div className="flex gap-4 overflow-x-auto py-2 text-center text-xs text-link">
              {[["🔄", "7-day Returns"], ["🚚", "Free Delivery"], ["💵", "Pay on Delivery"], ["🛡️", specMap.Warranty ? "Warranty" : "Secure transaction"], ["🔧", specMap.Installation ? "Free Installation" : "Top Brand"]].map(([i, t]) => (
                <div key={t} className="flex w-16 shrink-0 flex-col items-center gap-1"><span className="text-2xl" aria-hidden>{i}</span>{t}</div>
              ))}
            </div>
            <hr />
            <div>
              <h2 className="mb-2 text-lg font-bold">About this item</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-gray-800">
                {p.bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>
            <p className="text-sm text-gray-700">{p.description}</p>
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-4">
              <BuyBox p={buy} />
            </div>
          </div>
        </div>

        <FrequentlyBought items={[thisItem, ...fbt.map((f) => ({ ...f, hasVariants: f.variants.length > 0 }))]} />

        {specs.length > 0 && (
          <section className="border-t pt-6" aria-labelledby="spec-h">
            <h2 id="spec-h" className="mb-3 text-xl font-bold">Product specifications</h2>
            <table className="w-full max-w-2xl text-sm">
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k} className="border-b">
                    <th scope="row" className="w-1/3 bg-gray-50 px-3 py-2 text-left font-semibold text-gray-700">{k}</th>
                    <td className="px-3 py-2">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <div className="-mx-3 bg-page px-3 py-4 sm:-mx-6 sm:px-6">
          <ProductRow title="Similar products" products={similar} href={`/category/${p.category.slug}`} />
        </div>

        <Questions productId={p.id} slug={p.slug} questions={questions.map((q) => ({ ...q, createdAt: q.createdAt.toISOString(), answeredAt: q.answeredAt?.toISOString() ?? null }))} />

        <Reviews
          productId={p.id}
          slug={p.slug}
          rating={p.rating}
          count={p.reviewCount}
          breakdown={breakdown}
          reviews={reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))}
          canReview={!!delivered}
          hasReviewed={!!myReview}
        />

        <div className="-mx-3 bg-page px-3 py-4 sm:-mx-6 sm:px-6">
          <RecentlyViewed title="Your browsing history" excludeId={p.id} />
        </div>
      </div>
    </div>
  );
}
