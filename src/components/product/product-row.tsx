import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "./product-card";

export function ProductRow({ title, products, href, subtitle }: { title: string; products: ProductCardData[]; href?: string; subtitle?: React.ReactNode }) {
  if (!products.length) return null;
  return (
    <section className="rounded-lg bg-white p-4 shadow-sm" aria-label={title}>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="text-xl font-bold">{title}</h2>
        {subtitle}
        {href && <Link href={href} className="link text-sm">See all</Link>}
      </div>
      <div className="scroll-row">
        {products.map((p) => (
          <div key={p.id} className="w-[160px] shrink-0 sm:w-[200px]">
            <ProductCard p={p} compact />
          </div>
        ))}
      </div>
    </section>
  );
}
