import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { evaluateCoupon } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  const { code, itemsTotal } = await req.json().catch(() => ({}));
  if (typeof code !== "string" || !code.trim()) return NextResponse.json({ error: "Please enter a coupon code." }, { status: 400 });
  const total = Number(itemsTotal) || 0;
  const coupon = await prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  const r = evaluateCoupon(coupon, total);
  if ("error" in r) return NextResponse.json({ error: r.error }, { status: 400 });
  return NextResponse.json({ code: coupon!.code, discount: r.discount, description: coupon!.description });
}
