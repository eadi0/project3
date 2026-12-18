import { Suspense } from "react";
import Link from "next/link";
import type { Category } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { attrParam } from "@/lib/attributes";
import { searchProducts, getCategories, SORTS, type CatalogFilters, type SortKey } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { Filters } from "./filters";
import { SortSelect } from "./sort-select";
import { Pagination } from "./pagination";
import { EmptyState } from "@/components/ui/states";
import { one, many } from "@/lib/slug-params";

type Raw = Record<string, string | string[] | undefined>;

export function parseFilters(sp: Raw, preset: Partial<CatalogFilters> = {}, filterKeys: string[] = []): CatalogFilters {
  const num = (k: string) => {
    const v = one(sp[k]);
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
  };
  const sort = one(sp.sort) as SortKey | undefined;
  return {
    q: one(sp.q)?.slice(0, 100) || undefined,
    category: one(sp.category) || undefined,
    sub: one(sp.sub)?.slice(0, 80) || undefined,
    attrs: Object.fromEntries(
      filterKeys
        .map((k) => [k, (one(sp[attrParam(k)]) ?? "").split("|").map((v) => v.trim()).filter(Boolean).slice(0, 20)] as const)
        .filter(([, v]) => v.length)
    ),
    brands: many(sp.brand),
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    rating: num("rating"),
    discount: num("discount"),
    inStock: one(sp.inStock) === "1",
    sort: sort && sort in SORTS ? sort : undefined,
    page: num("page") || 1,
    ...preset,
    ...(sort && sort in SORTS ? { sort } : {}),
  };
}

export async function ListingPage({ title, intro, basePath, searchParams, preset = {}, category }: { title: string; intro?: string; basePath: string; searchParams: Raw; preset?: Partial<CatalogFilters>; category?: Category }) {
  // Category-specific filters (e.g. RAM for mobiles, Author for books) apply on category pages and filtered searches.
  const catSlug = preset.category ?? one(searchParams.category);
  const cat = category ?? (catSlug ? await prisma.category.findUnique({ where: { slug: catSlug } }) : null);
  const filterKeys = cat?.filterKeys ?? [];
  const filters = parseFilters(searchParams, preset, filterKeys);
  const [res, categories] = await Promise.all([searchProducts(filters, filterKeys), getCategories()]);
  const start = res.total ? (res.page - 1) * 24 + 1 : 0;
  const end = Math.min(res.page * 24, res.total);
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(searchParams)) if (typeof v === "string" && k !== "page") params[k] = v;
  const sortKey = filters.sort ?? "featured";
  const sortOptions = (["featured", "price-asc", "price-desc", "rating", "newest"] as SortKey[]).concat(
    preset.sort && !["featured", "price-asc", "price-desc", "rating", "newest"].includes(preset.sort) ? [preset.sort] : []
  );

  const subHref = (sub: string | null) => {
    const p = new URLSearchParams(params);
    if (sub) p.set("sub", sub);
    else p.delete("sub");
    const q = p.toString();
    return q ? `${basePath}?${q}` : basePath;
  };

  return (
    <div className="mx-auto max-w-[1500px] px-2 py-3 sm:px-4">
      {category && (
        <section
          className="mb-3 overflow-hidden rounded-lg text-white shadow-sm"
          style={{ background: `linear-gradient(110deg, ${category.color ?? "#131921"}, ${category.color ?? "#131921"}cc 60%, #131921)` }}
          aria-labelledby="cat-banner-h"
        >
          <div className="flex items-center gap-4 px-5 py-5 sm:px-8 sm:py-7">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Shop by category</p>
              <h1 id="cat-banner-h" className="text-2xl font-bold sm:text-3xl">{category.name}</h1>
              {category.description && <p className="mt-1 max-w-xl text-sm text-white/90">{category.description}</p>}
            </div>
            <span className="text-6xl sm:text-7xl" aria-hidden>{category.icon}</span>
          </div>
          {category.subcategories.length > 0 && (
            <nav aria-label={`${category.name} subcategories`} className="no-scrollbar flex gap-2 overflow-x-auto bg-black/20 px-5 py-3 sm:px-8">
              <Link href={subHref(null)} aria-current={!filters.sub ? "page" : undefined} className={`shrink-0 rounded-full px-3 py-1 text-sm ${!filters.sub ? "bg-white font-semibold text-gray-900" : "bg-white/15 hover:bg-white/25"}`}>All</Link>
              {category.subcategories.map((s) => (
                <Link key={s} href={subHref(s)} aria-current={filters.sub === s ? "page" : undefined} className={`shrink-0 rounded-full px-3 py-1 text-sm ${filters.sub === s ? "bg-white font-semibold text-gray-900" : "bg-white/15 hover:bg-white/25"}`}>
                  {s}
                </Link>
              ))}
            </nav>
          )}
        </section>
      )}
      <div className="mb-3 flex flex-col gap-2 rounded-lg bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          {category ? <h2 className="text-lg font-bold sm:text-xl">{filters.sub ?? title}</h2> : <h1 className="text-lg font-bold sm:text-xl">{title}</h1>}
          <p className="text-sm text-gray-700">
            {res.total ? (
              <>{start}-{end} of {res.total.toLocaleString("en-IN")} results{filters.q && <> for <span className="font-bold text-deal">&quot;{filters.q}&quot;</span></>}</>
            ) : (
              "0 results"
            )}
          </p>
          {intro && !category && <p className="mt-1 text-xs text-gray-500">{intro}</p>}
        </div>
        <Suspense>
          <SortSelect value={sortKey} options={sortOptions.map((k) => ({ key: k, label: SORTS[k].label }))} />
        </Suspense>
      </div>
      <div className="lg:flex lg:gap-5">
        <Suspense>
          <Filters
            categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
            brands={res.brands}
            priceRange={res.priceRange}
            facets={res.facets.map((f) => ({ ...f, param: attrParam(f.key) }))}
            lockedCategory={preset.category}
          />
        </Suspense>
        <div className="min-w-0 flex-1">
          {res.items.length ? (
            <>
              <ProductGrid products={res.items} />
              <Pagination page={res.page} pages={res.pages} basePath={basePath} params={params} />
            </>
          ) : (
            <EmptyState
              icon="🔍"
              title="No results found"
              message={filters.q ? `We couldn't find anything matching "${filters.q}". Try checking your spelling, using fewer words, or removing some filters.` : "No products match the selected filters. Try removing some filters."}
              action={{ href: basePath, label: "Clear filters" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
