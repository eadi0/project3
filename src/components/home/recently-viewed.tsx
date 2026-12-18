"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getRecentlyViewed } from "@/lib/client-store";
import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "@/components/product/product-card";
import { Skeleton } from "@/components/ui/skeleton";

export function RecentlyViewed({ title = "Recently Viewed", excludeId }: { title?: string; excludeId?: string }) {
  const [items, setItems] = useState<ProductCardData[] | null>(null);
  useEffect(() => {
    const ids = getRecentlyViewed().filter((x) => x !== excludeId);
    if (!ids.length) return setItems([]);
    fetch(`/api/products/by-ids?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then((d) => setItems(d.products))
      .catch(() => setItems([]));
  }, [excludeId]);

  if (items && !items.length) return null;
  return (
    <section className="rounded-lg bg-white p-4 shadow-sm" aria-label={title}>
      <div className="mb-3 flex items-baseline gap-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <Link href="/search" className="link text-sm">Keep shopping</Link>
      </div>
      <div className="scroll-row">
        {items === null
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[260px] w-[160px] shrink-0 sm:w-[200px]" />)
          : items.map((p) => (
              <div key={p.id} className="w-[160px] shrink-0 sm:w-[200px]">
                <ProductCard p={p} compact />
              </div>
            ))}
      </div>
    </section>
  );
}
