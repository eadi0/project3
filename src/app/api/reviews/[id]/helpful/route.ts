import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in to vote." }, { status: 401 });
  const { id } = await params;
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  if (review.userId === user.id) return NextResponse.json({ error: "You can't vote on your own review." }, { status: 400 });
  try {
    const updated = await prisma.$transaction(async (tx) => {
      await tx.reviewVote.create({ data: { reviewId: id, userId: user.id } });
      return tx.review.update({ where: { id }, data: { helpful: { increment: 1 } } });
    });
    return NextResponse.json({ helpful: updated.helpful });
  } catch {
    return NextResponse.json({ error: "You've already voted on this review." }, { status: 409 });
  }
}
