import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { questionSchema, firstError } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in to ask a question." }, { status: 401 });
  if (!rateLimit("q:" + user.id, 5, 60 * 60_000)) return NextResponse.json({ error: "You've asked a lot of questions. Please try again later." }, { status: 429 });
  const parsed = questionSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const exists = await prisma.product.findUnique({ where: { id: parsed.data.productId }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  await prisma.question.create({ data: { ...parsed.data, userId: user.id } });
  return NextResponse.json({ ok: true });
}
