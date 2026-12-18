import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productCardSelect } from "@/lib/catalog";

// Used by Recently Viewed and by the cart to refresh prices/stock.
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") || "").split(",").filter(Boolean).slice(0, 50);
  if (!ids.length) return NextResponse.json({ products: [] });
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { ...productCardSelect, variants: { select: { id: true, stock: true, price: true, mrp: true } } },
  });
  const ordered = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  return NextResponse.json({ products: ordered });
}
