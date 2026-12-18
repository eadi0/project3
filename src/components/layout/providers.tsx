"use client";
import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/lib/cart-context";
import { ToastProvider } from "@/components/ui/toast";
import { WishlistProvider } from "@/lib/wishlist-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ToastProvider>
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </ToastProvider>
    </SessionProvider>
  );
}
