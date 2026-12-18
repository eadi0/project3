import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { reviewSchema, firstError } from "@/lib/validators";
import { recomputeRating } from "@/lib/reviews";

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in to write a review." }, { status: 401 });
  const parsed = reviewSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;
  const bought = await prisma.orderItem.findFirst({
    where: { productId: d.productId, order: { userId: user.id, status: { in: ["DELIVERED", "RETURN_REQUESTED", "RETURNED"] } } },
  });
  if (!bought) return NextResponse.json({ error: "Only verified buyers can review this product." }, { status: 403 });
  const existing = await prisma.review.findUnique({ where: { productId_userId: { productId: d.productId, userId: user.id } } });
  if (existing) return NextResponse.json({ error: "You have already reviewed this product." }, { status: 409 });
  // Only accept image URLs that came from our own upload endpoint/storage.
  const images = d.images.filter((u) => u.startsWith("/uploads/") || u.startsWith("https://res.cloudinary.com/"));
  await prisma.review.create({ data: { ...d, images, userId: user.id, verified: true } });
  await recomputeRating(d.productId);
  return NextResponse.json({ ok: true });
}
