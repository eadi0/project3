import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ ids: [] });
  const items = await prisma.wishlistItem.findMany({ where: { userId: user.id }, select: { productId: true } });
  return NextResponse.json({ ids: items.map((i) => i.productId) });
}

async function body(req: NextRequest) {
  const d = await req.json().catch(() => ({}));
  return typeof d.productId === "string" ? d.productId : null;
}

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const productId = await body(req);
  if (!productId || !(await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })))
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  await prisma.wishlistItem.upsert({ where: { userId_productId: { userId: user.id, productId } }, update: {}, create: { userId: user.id, productId } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const productId = await body(req);
  if (!productId) return NextResponse.json({ error: "Product not found." }, { status: 400 });
  await prisma.wishlistItem.deleteMany({ where: { userId: user.id, productId } });
  return NextResponse.json({ ok: true });
}
