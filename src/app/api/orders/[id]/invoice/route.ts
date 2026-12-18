import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { buildInvoicePdf } from "@/lib/invoice";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s?.user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, ...(s.user.role === "ADMIN" ? {} : { userId: s.user.id }) },
    include: { items: true, user: { select: { name: true, email: true } } },
  });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const pdf = await buildInvoicePdf(order);
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Dukan-Invoice-${order.orderNumber}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
