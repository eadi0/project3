import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type { AttributeMap } from "./attributes";

export const PAGE_SIZE = 24;

export const SORTS = {
  featured: { label: "Featured", orderBy: [{ isFeatured: "desc" }, { salesCount: "desc" }] },
  "price-asc": { label: "Price: Low to High", orderBy: [{ price: "asc" }] },
  "price-desc": { label: "Price: High to Low", orderBy: [{ price: "desc" }] },
  rating: { label: "Avg. Customer Review", orderBy: [{ rating: "desc" }, { reviewCount: "desc" }] },
  newest: { label: "Newest Arrivals", orderBy: [{ createdAt: "desc" }] },
  bestsellers: { label: "Best Sellers", orderBy: [{ salesCount: "desc" }] },
  discount: { label: "Biggest Discount", orderBy: [{ discount: "desc" }] },
} satisfies Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput[] }>;
export type SortKey = keyof typeof SORTS;

export type CatalogFilters = {
  q?: string;
  category?: string;
  sub?: string;
  /** Attribute filters, e.g. { RAM: ["8 GB"], Colour: ["Black", "Blue"] } (values OR-ed, keys AND-ed). */
  attrs?: Record<string, string[]>;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  discount?: number;
  inStock?: boolean;
  deals?: boolean;
  sort?: SortKey;
  page?: number;
};

export const productCardSelect = {
  id: true,
  slug: true,
  title: true,
  brand: true,
  images: true,
  price: true,
  mrp: true,
  discount: true,
  rating: true,
  reviewCount: true,
  stock: true,
  dealEndsAt: true,
  createdAt: true,
  badges: true,
  deliveryDays: true,
  variants: { select: { id: true }, take: 1 },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export function buildWhere(f: CatalogFilters, opts: { ignorePrice?: boolean; ignoreBrand?: boolean; ignoreAttr?: string } = {}): Prisma.ProductWhereInput {
  const AND: Prisma.ProductWhereInput[] = [{ isActive: true }];
  if (f.q) {
    for (const term of f.q.trim().split(/\s+/).slice(0, 6)) {
      AND.push({
        OR: [
          { title: { contains: term, mode: "insensitive" } },
          { brand: { contains: term, mode: "insensitive" } },
          { description: { contains: term, mode: "insensitive" } },
          { subcategory: { contains: term, mode: "insensitive" } },
          { category: { name: { contains: term, mode: "insensitive" } } },
        ],
      });
    }
  }
  if (f.category) AND.push({ category: { slug: f.category } });
  if (f.sub) AND.push({ subcategory: f.sub });
  for (const [key, values] of Object.entries(f.attrs ?? {})) {
    if (key === opts.ignoreAttr || !values.length) continue;
    AND.push({ OR: values.map((v) => ({ attributes: { path: [key], array_contains: [v] } })) });
  }
  if (!opts.ignoreBrand && f.brands?.length) AND.push({ brand: { in: f.brands } });
  if (!opts.ignorePrice && f.minPrice != null) AND.push({ price: { gte: f.minPrice } });
  if (!opts.ignorePrice && f.maxPrice != null) AND.push({ price: { lte: f.maxPrice } });
  if (f.rating) AND.push({ rating: { gte: f.rating } });
  if (f.discount) AND.push({ discount: { gte: f.discount } });
  if (f.inStock) AND.push({ stock: { gt: 0 } });
  if (f.deals) AND.push({ dealEndsAt: { gt: new Date() } });
  return { AND };
}

export type Facet = { key: string; values: { value: string; count: number }[] };

/** Counts for each attribute filter of a category, each ignoring its own selection (so options stay visible). */
async function attributeFacets(f: CatalogFilters, keys: string[]): Promise<Facet[]> {
  if (!keys.length) return [];
  const rows = await Promise.all(
    keys.map((key) => prisma.product.findMany({ where: buildWhere({ ...f, page: 1 }, { ignoreAttr: key }), select: { attributes: true } }))
  );
  return keys
    .map((key, i) => {
      const counts = new Map<string, number>();
      for (const r of rows[i]) for (const v of ((r.attributes as AttributeMap)?.[key] ?? [])) counts.set(v, (counts.get(v) ?? 0) + 1);
      return { key, values: [...counts].map(([value, count]) => ({ value, count })).sort(sortValues) };
    });
}

/** Natural order: "4 GB" before "16 GB", "S" before "XL", otherwise alphabetical. */
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];
function sortValues(a: { value: string }, b: { value: string }) {
  const sa = SIZE_ORDER.indexOf(a.value), sb = SIZE_ORDER.indexOf(b.value);
  if (sa >= 0 && sb >= 0) return sa - sb;
  const unit = (v: string) => {
    const m = v.match(/^(?:UK\s*)?(\d+(?:\.\d+)?)\s*(TB|GB|kg|g|L|ml)?/i);
    if (!m) return null;
    const mult: Record<string, number> = { tb: 1e6, gb: 1e3, kg: 1e3, l: 1e3 };
    return Number(m[1]) * (mult[(m[2] ?? "").toLowerCase()] ?? 1);
  };
  const na = unit(a.value), nb = unit(b.value);
  if (na != null && nb != null && na !== nb) return na - nb;
  return a.value.localeCompare(b.value);
}

export async function searchProducts(f: CatalogFilters, facetKeys: string[] = []) {
  const where = buildWhere(f);
  const page = Math.max(1, f.page ?? 1);
  const sort = SORTS[f.sort ?? "featured"] ?? SORTS.featured;
  const [total, items, facetBrands, priceAgg] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: [...sort.orderBy, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: productCardSelect,
    }),
    prisma.product.groupBy({
      by: ["brand"],
      where: buildWhere(f, { ignoreBrand: true }),
      _count: { _all: true },
      orderBy: { brand: "asc" },
    }),
    prisma.product.aggregate({ where: buildWhere(f, { ignorePrice: true }), _min: { price: true }, _max: { price: true } }),
  ]);
  const facets = (await attributeFacets(f, facetKeys)).filter((x) => x.values.length > 1 || f.attrs?.[x.key]?.length);
  return {
    total,
    items,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    brands: facetBrands.map((b) => ({ name: b.brand, count: b._count._all })),
    priceRange: { min: priceAgg._min.price ?? 0, max: priceAgg._max.price ?? 0 },
    facets,
  };
}

export function getCategories() {
  return prisma.category.findMany({ orderBy: { sort: "asc" } });
}

export function productRow(where: Prisma.ProductWhereInput, orderBy: Prisma.ProductOrderByWithRelationInput[], take = 12) {
  return prisma.product.findMany({ where: { isActive: true, ...where }, orderBy, take, select: productCardSelect });
}
