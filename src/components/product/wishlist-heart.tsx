"use client";
import { useWishlist } from "@/lib/wishlist-context";

export function WishlistHeart({ productId, className = "absolute right-2 top-2 z-10" }: { productId: string; className?: string }) {
  const { has, toggle } = useWishlist();
  const on = has(productId);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        toggle(productId);
      }}
      aria-pressed={on}
      aria-label={on ? "Remove from Wishlist" : "Add to Wishlist"}
      className={`${className} flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow hover:scale-110`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? "#CC0C39" : "none"} stroke={on ? "#CC0C39" : "#374151"} strokeWidth="2" aria-hidden>
        <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3.1 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.7 0 5.9 3.8 4.4 7.2C19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
}
