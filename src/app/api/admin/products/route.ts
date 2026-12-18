import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema, firstError } from "@/lib/validators";
import { discountPercent } from "@/lib/format";
import { uniqueSlug } from "@/lib/admin";
import { deriveAttributes } from "@/lib/attributes";

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  const parsed = productSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { variants, dealEndsAt, ...d } = parsed.data;
  const stock = variants.length ? variants.reduce((s, v) => s + v.stock, 0) : d.stock;
  const category = await prisma.category.findUnique({ where: { id: d.categoryId } });
  if (!category) return NextResponse.json({ error: "Choose a category." }, { status: 400 });
  const product = await prisma.product.create({
    data: {
      ...d,
      subcategory: d.subcategory || null,
      sizeLabel: d.sizeLabel || null,
      attributes: deriveAttributes(category.filterKeys, d.specs, variants, d.sizeLabel || null),
      stock,
      slug: await uniqueSlug(d.title),
      discount: discountPercent(d.price, d.mrp),
      dealEndsAt: dealEndsAt ? new Date(dealEndsAt) : null,
      variants: { create: variants.map(({ id: _id, ...v }) => ({ ...v, color: v.color || null, size: v.size || null, price: v.price ?? null, mrp: v.mrp ?? null })) },
    },
  });
  return NextResponse.json({ id: product.id });
}
