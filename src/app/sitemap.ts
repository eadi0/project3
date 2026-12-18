import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/format";

// Built per request (and cached by the CDN), so deploying never needs the database at build time.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true } }),
  ]).catch((e) => {
    console.error("Sitemap: database unavailable", e);
    return [[], []] as [{ slug: string; updatedAt: Date }[], { slug: string }[]];
  });
  const staticPages = ["", "/deals", "/best-sellers", "/new-arrivals", "/search", "/customer-service"].map((p) => ({
    url: siteUrl(p),
    changeFrequency: "daily" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  return [
    ...staticPages,
    ...categories.map((c) => ({ url: siteUrl(`/category/${c.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: siteUrl(`/product/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
