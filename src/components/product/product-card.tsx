import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { ProductImg } from "@/components/ui/product-img";
import { Stars } from "@/components/ui/stars";
import { Price } from "@/components/ui/price";
import { Countdown } from "@/components/ui/countdown";
import { AddToCartButton } from "./add-to-cart-button";
import { WishlistHeart } from "./wishlist-heart";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/pricing";
import { Badges } from "@/components/ui/badges";
import { deliveryDate } from "@/lib/attributes";

export function ProductCard({ p, priority = false, compact = false }: { p: ProductCardData; priority?: boolean; compact?: boolean }) {
  const deal = p.dealEndsAt && new Date(p.dealEndsAt) > new Date();
  return (
    <article className="group relative flex h-full flex-col rounded-lg bg-white p-3 shadow-sm transition hover:shadow-md">
      <WishlistHeart productId={p.id} />
      <Link href={`/product/${p.slug}`} className="flex flex-1 flex-col">
        <div className="relative mb-2 aspect-square w-full overflow-hidden rounded-md bg-gray-50">
          <ProductImg src={p.images[0]} alt={p.title} priority={priority} className="transition duration-300 group-hover:scale-105" />
          {p.discount > 0 && (
            <span className="absolute left-0 top-2 rounded-r bg-deal px-2 py-0.5 text-xs font-bold text-white">{p.discount}% off</span>
          )}
        </div>
        <Badges p={p} max={compact ? 1 : 2} className="mb-1" />
        {!compact && <p className="text-xs text-gray-500">{p.brand}</p>}
        <h3 className="line-clamp-2 text-sm leading-snug text-gray-900 group-hover:text-deal">{p.title}</h3>
        <div className="mt-1 flex items-center gap-1 text-xs">
          <Stars rating={p.rating} />
          <span className="text-link">{p.reviewCount.toLocaleString("en-IN")}</span>
        </div>
        {deal && (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span className="rounded bg-deal px-1.5 py-0.5 text-[11px] font-semibold text-white">Limited time deal</span>
            <Countdown endsAt={p.dealEndsAt!} compact />
          </div>
        )}
        <div className="mt-1">
          <Price price={p.price} mrp={p.mrp} size="sm" />
        </div>
        {!compact && (
          <p className="mt-1 text-xs text-gray-700">
            {p.price >= FREE_DELIVERY_THRESHOLD ? <><b>FREE Delivery</b> {deliveryDate(p.deliveryDays)}</> : <>Delivery by <b>{deliveryDate(p.deliveryDays)}</b></>}
          </p>
        )}
        {p.stock > 0 && p.stock <= 5 && <p className="mt-0.5 text-xs font-medium text-deal">Only {p.stock} left in stock</p>}
        {p.stock <= 0 && <p className="mt-0.5 text-xs font-medium text-gray-500">Currently unavailable</p>}
      </Link>
      {!compact && <AddToCartButton p={p} className="mt-2" />}
    </article>
  );
}
