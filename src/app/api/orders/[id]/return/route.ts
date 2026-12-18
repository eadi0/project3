import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { addEvent } from "@/lib/orders";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { id } = await params;
  const { reason } = await req.json().catch(() => ({}));
  if (!reason || typeof reason !== "string") return NextResponse.json({ error: "Please choose a reason." }, { status: 400 });
  const order = await prisma.order.findFirst({ where: { id, userId: user.id }, include: { events: true } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const delivered = order.events.find((e) => e.status === "DELIVERED");
  if (order.status !== "DELIVERED" || !delivered) return NextResponse.json({ error: "Only delivered orders can be returned." }, { status: 400 });
  if (Date.now() - delivered.createdAt.getTime() > 7 * 86400_000) return NextResponse.json({ error: "The 7-day return window for this order has closed." }, { status: 400 });
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data: { status: "RETURN_REQUESTED", returnReason: reason.slice(0, 200) } });
    await addEvent(tx, id, "RETURN_REQUESTED", reason.slice(0, 200));
  });
  return NextResponse.json({ ok: true });
}
