"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart, MAX_QTY } from "@/lib/cart-context";
import { useToast } from "@/components/ui/toast";
import { useWishlist } from "@/lib/wishlist-context";
import { getLocation, setLocation, pushRecentlyViewed } from "@/lib/client-store";
import { Price } from "@/components/ui/price";
import { Countdown } from "@/components/ui/countdown";
import { formatINR } from "@/lib/format";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/pricing";

type Variant = { id: string; color: string | null; size: string | null; stock: number; price: number | null };
type P = { id: string; slug: string; title: string; images: string[]; price: number; mrp: number; stock: number; dealEndsAt: string | null; variants: Variant[] };

export function BuyBox({ p }: { p: P }) {
  const router = useRouter();
  const { add } = useCart();
  const { toast } = useToast();
  const wish = useWishlist();
  const colors = useMemo(() => [...new Set(p.variants.map((v) => v.color).filter(Boolean))] as string[], [p.variants]);
  const sizes = useMemo(() => [...new Set(p.variants.map((v) => v.size).filter(Boolean))] as string[], [p.variants]);
  const [color, setColor] = useState<string | null>(colors[0] ?? null);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [delivery, setDelivery] = useState<{ label: string; city: string; cod: boolean } | null>(null);
  const [pinError, setPinError] = useState("");
  const [variantError, setVariantError] = useState("");

  useEffect(() => {
    pushRecentlyViewed(p.id);
    const loc = getLocation();
    if (loc) {
      setPin(loc.pincode);
      checkPin(loc.pincode, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id]);

  const variant = p.variants.length
    ? p.variants.find((v) => (colors.length ? v.color === color : true) && (sizes.length ? v.size === size : true)) ?? null
    : null;
  const needsSize = sizes.length > 0 && !size;
  const price = variant?.price ?? p.price;
  const stock = p.variants.length ? (variant ? variant.stock : needsSize ? p.stock : 0) : p.stock;
  const maxQty = Math.max(1, Math.min(MAX_QTY, stock));
  const stockFor = (c: string | null, s: string | null) =>
    p.variants.filter((v) => (c == null || v.color === c) && (s == null || v.size === s)).reduce((a, v) => a + v.stock, 0);

  async function checkPin(code: string, save = true) {
    setPinError("");
    const r = await fetch(`/api/pincode?pin=${code}`);
    const d = await r.json();
    if (!r.ok) {
      setDelivery(null);
      return setPinError(d.error);
    }
    setDelivery({ label: d.deliveryLabel, city: d.city, cod: d.cod });
    if (save) setLocation({ pincode: code, city: d.city });
  }

  function addToCart(): boolean {
    if (p.variants.length && !variant) {
      setVariantError(needsSize ? "Please select a size." : "Please select an option.");
      return false;
    }
    if (stock <= 0) return false;
    const label = variant ? [variant.color, variant.size].filter(Boolean).join(" / ") : null;
    add({ productId: p.id, variantId: variant?.id ?? null, variantLabel: label, slug: p.slug, title: p.title, image: p.images[0], price, mrp: p.mrp, stock }, qty);
    return true;
  }

  const deal = p.dealEndsAt && new Date(p.dealEndsAt) > new Date();
  return (
    <div className="space-y-4">
      {deal && (
        <div className="flex items-center gap-2">
          <span className="rounded bg-deal px-2 py-1 text-xs font-bold text-white">Limited time deal</span>
          <Countdown endsAt={p.dealEndsAt!} />
        </div>
      )}
      <div>
        <Price price={price} mrp={p.mrp} size="lg" showSave />
        <p className="text-sm text-gray-700">Inclusive of all taxes</p>
        {price >= FREE_DELIVERY_THRESHOLD && <p className="mt-1 text-sm"><b>FREE delivery</b> on this item</p>}
      </div>

      {colors.length > 0 && (
        <fieldset>
          <legend className="mb-1 text-sm">Colour: <b>{color}</b></legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const out = stockFor(c, size) === 0;
              return (
                <button key={c} type="button" onClick={() => { setColor(c); setVariantError(""); }} aria-pressed={color === c} className={`rounded-md border px-3 py-1.5 text-sm ${color === c ? "border-accent bg-accent-soft ring-1 ring-accent" : "border-gray-300 bg-white hover:bg-gray-50"} ${out ? "text-gray-400 line-through" : ""}`}>
                  {c}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-1 text-sm">Size: <b>{size ?? "Select"}</b></legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const out = stockFor(color, s) === 0;
              return (
                <button key={s} type="button" disabled={out} onClick={() => { setSize(s); setVariantError(""); setQty(1); }} aria-pressed={size === s} className={`min-w-12 rounded-md border px-3 py-1.5 text-sm ${size === s ? "border-accent bg-accent-soft ring-1 ring-accent" : "border-gray-300 bg-white hover:bg-gray-50"} disabled:cursor-not-allowed disabled:text-gray-400 disabled:line-through`}>
                  {s}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      {variantError && <p className="text-sm text-red-600" role="alert">{variantError}</p>}

      <div className="space-y-3 rounded-lg border border-gray-300 p-4">
        <div className="text-sm">
          <label htmlFor="pdp-pin" className="mb-1 block font-semibold">Check delivery</label>
          <form onSubmit={(e) => { e.preventDefault(); checkPin(pin); }} className="flex gap-2">
            <input id="pdp-pin" className="input !py-1.5" inputMode="numeric" maxLength={6} placeholder="Enter PIN code" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
            <button className="btn-secondary !px-3 !py-1">Check</button>
          </form>
          {pinError && <p className="mt-1 text-red-600" role="alert">{pinError}</p>}
          {delivery && (
            <p className="mt-2">
              🚚 Delivery by <b>{delivery.label}</b> to {delivery.city} {pin}.
              {delivery.cod ? " Cash on Delivery available." : " Cash on Delivery not available."}
            </p>
          )}
        </div>
        <p className={`text-lg font-medium ${stock <= 0 ? "text-deal" : stock <= 5 ? "text-deal" : "text-success"}`}>
          {stock <= 0 ? "Currently unavailable" : stock <= 5 ? `Only ${stock} left in stock — order soon.` : "In stock"}
        </p>
        <p className="text-xs text-gray-600">Ships from and sold by Dukan. 7-day easy returns.</p>
        {stock > 0 && (
          <>
            <label className="flex items-center gap-2 text-sm">
              Quantity:
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="rounded-md border border-gray-300 bg-gray-50 px-2 py-1">
                {Array.from({ length: maxQty }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </label>
            <button className="btn-yellow w-full" onClick={() => addToCart() && toast(`Added to Cart — ${formatINR(price * qty)}`)}>
              Add to Cart
            </button>
            <button className="btn-primary w-full" onClick={() => addToCart() && router.push("/checkout")}>
              Buy Now
            </button>
          </>
        )}
        <button className="btn-secondary w-full" onClick={() => wish.toggle(p.id)}>
          {wish.has(p.id) ? "♥ In your Wishlist" : "♡ Add to Wishlist"}
        </button>
      </div>
    </div>
  );
}
