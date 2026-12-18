import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 60);
  const category = req.nextUrl.searchParams.get("category") || "";
  if (q.length < 2) return NextResponse.json({ suggestions: [] });
  const [products, cats, brands] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        ...(category ? { category: { slug: category } } : {}),
        OR: [{ title: { contains: q, mode: "insensitive" } }, { brand: { contains: q, mode: "insensitive" } }],
      },
      select: { title: true, slug: true, category: { select: { name: true } } },
      orderBy: { salesCount: "desc" },
      take: 6,
    }),
    prisma.category.findMany({ where: { name: { contains: q, mode: "insensitive" } }, take: 2 }),
    prisma.product.findMany({ where: { brand: { contains: q, mode: "insensitive" }, isActive: true }, distinct: ["brand"], select: { brand: true }, take: 2 }),
  ]);
  const suggestions = [
    ...cats.map((c) => ({ type: "category", label: c.name, href: `/category/${c.slug}`, sub: "Category" })),
    ...brands.map((b) => ({ type: "brand", label: b.brand, href: `/search?brand=${encodeURIComponent(b.brand)}`, sub: "Brand" })),
    ...products.map((p) => ({ type: "product", label: p.title, href: `/product/${p.slug}`, sub: `in ${p.category.name}` })),
  ];
  return NextResponse.json({ suggestions }, { headers: { "Cache-Control": "public, max-age=60" } });
}
