"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart, MAX_QTY, type CartItem } from "@/lib/cart-context";
import { useToast } from "@/components/ui/toast";
import { ProductImg } from "@/components/ui/product-img";
import { Skeleton } from "@/components/ui/skeleton";
import { FreeDeliveryBar } from "@/components/checkout/free-delivery-bar";
import { QtyStepper } from "@/components/checkout/qty-stepper";
import { formatINR, discountPercent } from "@/lib/format";
import { deliveryChargeFor } from "@/lib/pricing";
import { RecentlyViewed } from "@/components/home/recently-viewed";

export default function CartPage() {
  const cart = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState("");

  // Refresh prices & stock from the server so the cart never shows stale numbers.
  useEffect(() => {
    if (!cart.ready) return;
    const all = [...cart.items, ...cart.saved];
    if (!all.length) return;
    fetch(`/api/products/by-ids?ids=${[...new Set(all.map((i) => i.productId))].join(",")}`)
      .then((r) => r.json())
      .then((d: { products: { id: string; price: number; mrp: number; stock: number; variants: { id: string; stock: number; price: number | null; mrp: number | null }[] }[] }) => {
        const updates: Record<string, { price: number; mrp: number; stock: number }> = {};
        for (const it of all) {
          const p = d.products.find((x) => x.id === it.productId);
          if (!p) continue;
          const v = it.variantId ? p.variants.find((x) => x.id === it.variantId) : null;
          updates[it.key] = { price: v?.price ?? p.price, mrp: v?.mrp ?? (v?.price ? Math.max(v.price, p.mrp) : p.mrp), stock: v ? v.stock : p.stock };
        }
        cart.refresh(updates);
      })
      .catch(() => {});
    const saved = sessionStorage.getItem("dukan_coupon");
    if (saved) setCoupon(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.ready]);

  const available = cart.items.filter((i) => i.stock > 0);
  const subtotal = available.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = available.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    // Re-validate the coupon whenever the subtotal changes.
    if (!applied) return;
    fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: applied.code, itemsTotal: subtotal }) })
      .then(async (r) => {
        const d = await r.json();
        if (r.ok) setApplied({ code: d.code, discount: d.discount });
        else {
          setApplied(null);
          setCouponError(d.error);
          sessionStorage.removeItem("dukan_coupon");
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setCouponError("");
    const r = await fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: coupon, itemsTotal: subtotal }) });
    const d = await r.json();
    if (!r.ok) {
      setApplied(null);
      return setCouponError(d.error);
    }
    setApplied({ code: d.code, discount: d.discount });
    sessionStorage.setItem("dukan_coupon", d.code);
    toast(`Coupon ${d.code} applied — you save ${formatINR(d.discount)}`);
  }

  if (!cart.ready)
    return (
      <div className="mx-auto max-w-6xl space-y-3 p-4" role="status" aria-label="Loading cart">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );

  const delivery = deliveryChargeFor(subtotal);
  const discount = applied?.discount ?? 0;

  return (
    <div className="mx-auto max-w-[1400px] space-y-4 px-2 py-4 sm:px-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-lg bg-white p-4 shadow-sm" aria-labelledby="cart-h">
          <div className="flex items-end justify-between border-b pb-2">
            <h1 id="cart-h" className="text-2xl font-medium sm:text-3xl">Shopping Cart</h1>
            {cart.items.length > 0 && <span className="hidden text-sm text-gray-600 sm:block">Price</span>}
          </div>
          {!cart.items.length ? (
            <div className="py-10 text-center">
              <div className="mb-2 text-6xl" aria-hidden>🛒</div>
              <h2 className="text-xl font-bold">Your Dukan Cart is empty</h2>
              <p className="mt-1 text-sm text-gray-600">Your shopping cart is waiting. Give it purpose — fill it with electronics, fashion, groceries and more.</p>
              <Link href="/" className="btn-primary mt-4">Continue shopping</Link>
            </div>
          ) : (
            <ul>
              {cart.items.map((it) => (
                <CartRow
                  key={it.key}
                  it={it}
                  onQty={(n) => cart.setQty(it.key, n)}
                  onDelete={() => {
                    cart.remove(it.key);
                    toast("Removed from Cart", "info");
                  }}
                  onSave={() => {
                    cart.saveForLater(it.key);
                    toast("Saved for later", "info");
                  }}
                />
              ))}
            </ul>
          )}
          {cart.items.length > 0 && (
            <p className="pt-3 text-right text-lg">
              Subtotal ({count} item{count !== 1 ? "s" : ""}): <b>{formatINR(subtotal)}</b>
            </p>
          )}
        </section>

        {cart.items.length > 0 && (
          <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start" aria-label="Order summary">
            <div className="space-y-3 rounded-lg bg-white p-4 shadow-sm">
              <FreeDeliveryBar subtotal={subtotal} />
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between"><dt>Items ({count}):</dt><dd>{formatINR(subtotal)}</dd></div>
                <div className="flex justify-between"><dt>Delivery:</dt><dd>{delivery ? formatINR(delivery) : <span className="text-success">FREE</span>}</dd></div>
                {discount > 0 && <div className="flex justify-between text-success"><dt>Coupon ({applied?.code}):</dt><dd>−{formatINR(discount)}</dd></div>}
                <div className="flex justify-between border-t pt-2 text-lg font-bold"><dt>Order total:</dt><dd>{formatINR(subtotal + delivery - discount)}</dd></div>
              </dl>
              <button
                className="btn-yellow w-full"
                disabled={!available.length}
                onClick={() => {
                  if (applied) sessionStorage.setItem("dukan_coupon", applied.code);
                  else sessionStorage.removeItem("dukan_coupon");
                  router.push("/checkout");
                }}
              >
                Proceed to Buy ({count} item{count !== 1 ? "s" : ""})
              </button>
            </div>
            <form onSubmit={applyCoupon} className="space-y-2 rounded-lg bg-white p-4 shadow-sm">
              <label htmlFor="coupon" className="label">Have a coupon code?</label>
              <div className="flex gap-2">
                <input id="coupon" className="input uppercase" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="e.g. WELCOME10" maxLength={20} />
                <button className="btn-secondary !px-4">Apply</button>
              </div>
              {applied && (
                <p className="text-sm text-success">
                  ✓ {applied.code} applied.{" "}
                  <button type="button" className="link" onClick={() => { setApplied(null); setCoupon(""); sessionStorage.removeItem("dukan_coupon"); }}>Remove</button>
                </p>
              )}
              {couponError && <p className="text-sm text-red-600" role="alert">{couponError}</p>}
              <p className="text-xs text-gray-500">Try WELCOME10, FLAT200 or DUKAN25.</p>
            </form>
          </aside>
        )}
      </div>

      {cart.saved.length > 0 && (
        <section className="rounded-lg bg-white p-4 shadow-sm" aria-labelledby="saved-h">
          <h2 id="saved-h" className="mb-3 text-xl font-bold">Saved for later ({cart.saved.length} item{cart.saved.length !== 1 ? "s" : ""})</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cart.saved.map((it) => (
              <div key={it.key} className="flex flex-col rounded-lg border p-3">
                <Link href={`/product/${it.slug}`} className="relative mb-2 aspect-square">
                  <ProductImg src={it.image} alt={it.title} sizes="200px" />
                </Link>
                <Link href={`/product/${it.slug}`} className="line-clamp-2 text-sm hover:text-deal">{it.title}</Link>
                {it.variantLabel && <p className="text-xs text-gray-600">{it.variantLabel}</p>}
                <p className="font-bold">{formatINR(it.price)}</p>
                <p className={`text-xs ${it.stock > 0 ? "text-success" : "text-deal"}`}>{it.stock > 0 ? "In stock" : "Out of stock"}</p>
                <div className="mt-auto space-y-1 pt-2">
                  <button className="btn-secondary w-full !py-1 text-xs" disabled={it.stock <= 0} onClick={() => { cart.moveToCart(it.key); toast("Moved to Cart"); }}>Move to Cart</button>
                  <button className="link w-full text-xs" onClick={() => cart.removeSaved(it.key)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <RecentlyViewed title="Customers who viewed items in your browsing history also viewed" />
    </div>
  );
}

function CartRow({ it, onQty, onDelete, onSave }: { it: CartItem; onQty: (n: number) => void; onDelete: () => void; onSave: () => void }) {
  const off = discountPercent(it.price, it.mrp);
  return (
    <li className="flex gap-3 border-b py-4 sm:gap-4">
      <Link href={`/product/${it.slug}`} className="relative h-24 w-24 shrink-0 sm:h-36 sm:w-36">
        <ProductImg src={it.image} alt={it.title} sizes="144px" />
      </Link>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex justify-between gap-2">
          <Link href={`/product/${it.slug}`} className="line-clamp-2 text-sm font-medium hover:text-deal sm:text-base">{it.title}</Link>
          <div className="shrink-0 text-right">
            <p className="text-lg font-bold">{formatINR(it.price)}</p>
            {off > 0 && <p className="text-xs text-gray-500"><s>{formatINR(it.mrp)}</s> <span className="text-deal">{off}% off</span></p>}
          </div>
        </div>
        {it.variantLabel && <p className="text-xs text-gray-700"><b>Option:</b> {it.variantLabel}</p>}
        <p className={`text-xs font-medium ${it.stock <= 0 ? "text-deal" : it.stock <= 5 ? "text-deal" : "text-success"}`}>
          {it.stock <= 0 ? "Out of stock — this item won't be included in your order" : it.stock <= 5 ? `Only ${it.stock} left in stock` : "In stock"}
        </p>
        <p className="text-xs text-gray-600">Eligible for FREE delivery on orders over ₹499</p>
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
          <QtyStepper value={it.quantity} max={Math.min(MAX_QTY, it.stock || 1)} onChange={onQty} onDelete={onDelete} />
          <span className="text-gray-300">|</span>
          <button onClick={onDelete} className="link">Delete</button>
          <span className="text-gray-300">|</span>
          <button onClick={onSave} className="link">Save for later</button>
        </div>
      </div>
    </li>
  );
}
