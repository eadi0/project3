import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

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
  variants: { select: { id: true }, take: 1 },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export function buildWhere(f: CatalogFilters, opts: { ignorePrice?: boolean; ignoreBrand?: boolean } = {}): Prisma.ProductWhereInput {
  const AND: Prisma.ProductWhereInput[] = [{ isActive: true }];
  if (f.q) {
    for (const term of f.q.trim().split(/\s+/).slice(0, 6)) {
      AND.push({
        OR: [
          { title: { contains: term, mode: "insensitive" } },
          { brand: { contains: term, mode: "insensitive" } },
          { description: { contains: term, mode: "insensitive" } },
          { category: { name: { contains: term, mode: "insensitive" } } },
        ],
      });
    }
  }
  if (f.category) AND.push({ category: { slug: f.category } });
  if (!opts.ignoreBrand && f.brands?.length) AND.push({ brand: { in: f.brands } });
  if (!opts.ignorePrice && f.minPrice != null) AND.push({ price: { gte: f.minPrice } });
  if (!opts.ignorePrice && f.maxPrice != null) AND.push({ price: { lte: f.maxPrice } });
  if (f.rating) AND.push({ rating: { gte: f.rating } });
  if (f.discount) AND.push({ discount: { gte: f.discount } });
  if (f.inStock) AND.push({ stock: { gt: 0 } });
  if (f.deals) AND.push({ dealEndsAt: { gt: new Date() } });
  return { AND };
}

export async function searchProducts(f: CatalogFilters) {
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
  return {
    total,
    items,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    brands: facetBrands.map((b) => ({ name: b.brand, count: b._count._all })),
    priceRange: { min: priceAgg._min.price ?? 0, max: priceAgg._max.price ?? 0 },
  };
}

export function getCategories() {
  return prisma.category.findMany({ orderBy: { sort: "asc" } });
}

export function productRow(where: Prisma.ProductWhereInput, orderBy: Prisma.ProductOrderByWithRelationInput[], take = 12) {
  return prisma.product.findMany({ where: { isActive: true, ...where }, orderBy, take, select: productCardSelect });
}
