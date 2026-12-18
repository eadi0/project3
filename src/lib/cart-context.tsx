"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string; // productId:variantId
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
  slug: string;
  title: string;
  image: string;
  price: number;
  mrp: number;
  quantity: number;
  stock: number;
};

type CartCtx = {
  items: CartItem[];
  saved: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  add: (item: Omit<CartItem, "key" | "quantity">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  saveForLater: (key: string) => void;
  moveToCart: (key: string) => void;
  removeSaved: (key: string) => void;
  clear: () => void;
  refresh: (updates: Record<string, { price: number; mrp: number; stock: number }>) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "dukan_cart_v1";
export const MAX_QTY = 10;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [saved, setSaved] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        setItems(Array.isArray(d.items) ? d.items : []);
        setSaved(Array.isArray(d.saved) ? d.saved : []);
      }
    } catch {}
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        const d = JSON.parse(e.newValue);
        setItems(d.items ?? []);
        setSaved(d.saved ?? []);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ items, saved }));
  }, [items, saved, ready]);

  const add = useCallback<CartCtx["add"]>((item, qty = 1) => {
    const key = `${item.productId}:${item.variantId ?? ""}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      const cap = Math.min(MAX_QTY, item.stock || MAX_QTY);
      if (existing) return prev.map((i) => (i.key === key ? { ...i, ...item, quantity: Math.min(cap, i.quantity + qty) } : i));
      return [...prev, { ...item, key, quantity: Math.min(cap, qty) }];
    });
    setSaved((s) => s.filter((i) => i.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY, i.stock || MAX_QTY, qty)) } : i)));
  }, []);
  const remove = useCallback((key: string) => setItems((p) => p.filter((i) => i.key !== key)), []);
  const saveForLater = useCallback((key: string) => {
    setItems((prev) => {
      const it = prev.find((i) => i.key === key);
      if (it) setSaved((s) => [it, ...s.filter((x) => x.key !== key)]);
      return prev.filter((i) => i.key !== key);
    });
  }, []);
  const moveToCart = useCallback((key: string) => {
    setSaved((prev) => {
      const it = prev.find((i) => i.key === key);
      if (it) setItems((s) => (s.some((x) => x.key === key) ? s : [...s, it]));
      return prev.filter((i) => i.key !== key);
    });
  }, []);
  const removeSaved = useCallback((key: string) => setSaved((p) => p.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);
  const refresh = useCallback<CartCtx["refresh"]>((updates) => {
    const apply = (list: CartItem[]) => list.map((i) => (updates[i.key] ? { ...i, ...updates[i.key] } : i));
    setItems(apply);
    setSaved(apply);
  }, []);

  const value = useMemo(
    () => ({
      items,
      saved,
      ready,
      count: items.reduce((s, i) => s + i.quantity, 0),
      subtotal: items.reduce((s, i) => s + i.quantity * i.price, 0),
      add, setQty, remove, saveForLater, moveToCart, removeSaved, clear, refresh,
    }),
    [items, saved, ready, add, setQty, remove, saveForLater, moveToCart, removeSaved, clear, refresh]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
