import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema, firstError } from "@/lib/validators";
import { discountPercent } from "@/lib/format";
import { uniqueSlug } from "@/lib/admin";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  const { id } = await params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const parsed = productSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { variants, dealEndsAt, ...d } = parsed.data;
  const stock = variants.length ? variants.reduce((s, v) => s + v.stock, 0) : d.stock;
  await prisma.$transaction(async (tx) => {
    // Sync variants: update existing, create new, delete removed.
    const keep = variants.filter((v) => v.id).map((v) => v.id!);
    await tx.variant.deleteMany({ where: { productId: id, id: { notIn: keep } } });
    for (const { id: vid, ...v } of variants) {
      const data = { color: v.color || null, size: v.size || null, stock: v.stock, price: v.price ?? null };
      if (vid) await tx.variant.updateMany({ where: { id: vid, productId: id }, data });
      else await tx.variant.create({ data: { ...data, productId: id } });
    }
    await tx.product.update({
      where: { id },
      data: {
        ...d,
        stock,
        slug: d.title !== existing.title ? await uniqueSlug(d.title, id) : existing.slug,
        discount: discountPercent(d.price, d.mrp),
        dealEndsAt: dealEndsAt ? new Date(dealEndsAt) : null,
      },
    });
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  const { id } = await params;
  const ordered = await prisma.orderItem.count({ where: { productId: id } });
  if (ordered) {
    // Keep order history intact: hide instead of deleting.
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    return NextResponse.json({ ok: true, hidden: true });
  }
  await prisma.product.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
