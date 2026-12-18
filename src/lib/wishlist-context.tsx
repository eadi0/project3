"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useToast } from "@/components/ui/toast";

type Ctx = { ids: Set<string>; toggle: (productId: string) => Promise<void>; has: (id: string) => boolean };
const WishCtx = createContext<Ctx>({ ids: new Set(), toggle: async () => {}, has: () => false });

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const [ids, setIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status !== "authenticated") {
      setIds(new Set());
      return;
    }
    fetch("/api/wishlist")
      .then((r) => (r.ok ? r.json() : { ids: [] }))
      .then((d) => setIds(new Set(d.ids)))
      .catch(() => {});
  }, [status]);

  const toggle = useCallback(
    async (productId: string) => {
      if (status !== "authenticated") {
        toast("Please sign in to use your Wishlist.", "info");
        router.push(`/signin?callbackUrl=${encodeURIComponent(pathname)}`);
        return;
      }
      const had = ids.has(productId);
      setIds((s) => {
        const n = new Set(s);
        had ? n.delete(productId) : n.add(productId);
        return n;
      });
      const res = await fetch("/api/wishlist", {
        method: had ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (!res.ok) {
        toast("Something went wrong. Please try again.", "error");
        setIds((s) => {
          const n = new Set(s);
          had ? n.add(productId) : n.delete(productId);
          return n;
        });
        return;
      }
      toast(had ? "Removed from Wishlist" : "Added to Wishlist");
    },
    [ids, status, toast, router, pathname]
  );

  return <WishCtx.Provider value={{ ids, toggle, has: (id) => ids.has(id) }}>{children}</WishCtx.Provider>;
}

export const useWishlist = () => useContext(WishCtx);
