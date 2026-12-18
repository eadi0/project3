import { Suspense } from "react";
import { searchProducts, getCategories, SORTS, type CatalogFilters, type SortKey } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { Filters } from "./filters";
import { SortSelect } from "./sort-select";
import { Pagination } from "./pagination";
import { EmptyState } from "@/components/ui/states";
import { one, many } from "@/lib/slug-params";

type Raw = Record<string, string | string[] | undefined>;

export function parseFilters(sp: Raw, preset: Partial<CatalogFilters> = {}): CatalogFilters {
  const num = (k: string) => {
    const v = one(sp[k]);
    const n = v ? Number(v) : NaN;
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
  };
  const sort = one(sp.sort) as SortKey | undefined;
  return {
    q: one(sp.q)?.slice(0, 100) || undefined,
    category: one(sp.category) || undefined,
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

export async function ListingPage({ title, intro, basePath, searchParams, preset = {} }: { title: string; intro?: string; basePath: string; searchParams: Raw; preset?: Partial<CatalogFilters> }) {
  const filters = parseFilters(searchParams, preset);
  const [res, categories] = await Promise.all([searchProducts(filters), getCategories()]);
  const start = res.total ? (res.page - 1) * 24 + 1 : 0;
  const end = Math.min(res.page * 24, res.total);
  const params: Record<string, string> = {};
  for (const [k, v] of Object.entries(searchParams)) if (typeof v === "string" && k !== "page") params[k] = v;
  const sortKey = filters.sort ?? "featured";
  const sortOptions = (["featured", "price-asc", "price-desc", "rating", "newest"] as SortKey[]).concat(
    preset.sort && !["featured", "price-asc", "price-desc", "rating", "newest"].includes(preset.sort) ? [preset.sort] : []
  );

  return (
    <div className="mx-auto max-w-[1500px] px-2 py-3 sm:px-4">
      <div className="mb-3 flex flex-col gap-2 rounded-lg bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold sm:text-xl">{title}</h1>
          <p className="text-sm text-gray-700">
            {res.total ? (
              <>{start}-{end} of {res.total.toLocaleString("en-IN")} results{filters.q && <> for <span className="font-bold text-deal">&quot;{filters.q}&quot;</span></>}</>
            ) : (
              "0 results"
            )}
          </p>
          {intro && <p className="mt-1 text-xs text-gray-500">{intro}</p>}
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
