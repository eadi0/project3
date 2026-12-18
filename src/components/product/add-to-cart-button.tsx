"use client";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/ui/toast";
import type { ProductCardData } from "@/lib/catalog";

export function AddToCartButton({ p, className = "" }: { p: ProductCardData; className?: string }) {
  const { add } = useCart();
  const { toast } = useToast();
  if (p.stock <= 0) return <p className={`text-center text-sm font-medium text-deal ${className}`}>Currently unavailable</p>;
  // Products with variants need a size/colour choice first.
  if (p.variants.length)
    return (
      <Link href={`/product/${p.slug}`} className={`btn-secondary w-full !py-1.5 ${className}`}>
        See options
      </Link>
    );
  return (
    <button
      className={`btn-yellow w-full !py-1.5 ${className}`}
      onClick={() => {
        add({ productId: p.id, slug: p.slug, title: p.title, image: p.images[0], price: p.price, mrp: p.mrp, stock: p.stock });
        toast("Added to Cart");
      }}
    >
      Add to Cart
    </button>
  );
}
