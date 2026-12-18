"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/ui/toast";
import { ProductImg } from "@/components/ui/product-img";
import { formatINR } from "@/lib/format";

type Item = { id: string; slug: string; title: string; images: string[]; price: number; mrp: number; stock: number; hasVariants: boolean };

export function FrequentlyBought({ items }: { items: Item[] }) {
  const { add } = useCart();
  const { toast } = useToast();
  const [sel, setSel] = useState<Set<string>>(new Set(items.filter((i) => i.stock > 0 && !i.hasVariants).map((i) => i.id)));
  if (items.length < 2) return null;
  const chosen = items.filter((i) => sel.has(i.id));
  const total = chosen.reduce((s, i) => s + i.price, 0);
  return (
    <section className="border-t pt-6" aria-labelledby="fbt-h">
      <h2 id="fbt-h" className="mb-4 text-xl font-bold">Frequently bought together</h2>
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          {items.map((i, idx) => (
            <div key={i.id} className="flex items-center gap-2">
              {idx > 0 && <span className="text-2xl text-gray-400" aria-hidden>+</span>}
              <Link href={`/product/${i.slug}`} className="relative h-24 w-24 overflow-hidden rounded border bg-white sm:h-28 sm:w-28">
                <ProductImg src={i.images[0]} alt={i.title} sizes="112px" />
              </Link>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-sm">Total price: <b className="text-lg">{formatINR(total)}</b></p>
          <button
            className="btn-yellow"
            disabled={!chosen.length}
            onClick={() => {
              chosen.forEach((i) => add({ productId: i.id, slug: i.slug, title: i.title, image: i.images[0], price: i.price, mrp: i.mrp, stock: i.stock }));
              toast(`Added ${chosen.length} items to Cart`);
            }}
          >
            Add {chosen.length === items.length ? "all " : ""}{chosen.length} to Cart
          </button>
          <ul className="space-y-1 text-sm">
            {items.map((i, idx) => (
              <li key={i.id}>
                <label className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1 accent-link" disabled={i.stock <= 0 || i.hasVariants} checked={sel.has(i.id)} onChange={() => setSel((s) => { const n = new Set(s); n.has(i.id) ? n.delete(i.id) : n.add(i.id); return n; })} />
                  <span>
                    {idx === 0 ? <b>This item: </b> : null}
                    <span className="line-clamp-1 inline">{i.title}</span> <b>{formatINR(i.price)}</b>
                    {i.hasVariants && <span className="text-xs text-gray-500"> (choose options on product page)</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
