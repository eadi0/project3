"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/ui/toast";
import { Logo } from "@/components/ui/logo";
import { ProductImg } from "@/components/ui/product-img";
import { Skeleton } from "@/components/ui/skeleton";
import { AddressForm, type Address } from "@/components/checkout/address-form";
import { DemoGateway } from "@/components/checkout/demo-gateway";
import { payWithRazorpay, verifyPayment, type PaymentInfo } from "@/components/checkout/payment";
import { formatINR } from "@/lib/format";
import { deliveryChargeFor } from "@/lib/pricing";

type Step = 1 | 2 | 3;
type Method = "CARD" | "UPI" | "NETBANKING" | "COD";

const METHODS: { id: Method; title: string; desc: string; icon: string }[] = [
  { id: "UPI", title: "UPI", desc: "Google Pay, PhonePe, Paytm or any UPI app", icon: "📲" },
  { id: "CARD", title: "Credit or Debit Card", desc: "Visa, Mastercard, RuPay — entered securely on the payment gateway", icon: "💳" },
  { id: "NETBANKING", title: "Net Banking", desc: "All major Indian banks", icon: "🏦" },
  { id: "COD", title: "Cash on Delivery / Pay on Delivery", desc: "Pay with cash or UPI when your order arrives", icon: "💵" },
];

export default function CheckoutPage() {
  const cart = useCart();
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>(1);
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [addressId, setAddressId] = useState<string>("");
  const [adding, setAdding] = useState(false);
  const [method, setMethod] = useState<Method>("UPI");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [demo, setDemo] = useState<{ orderId: string; info: Extract<PaymentInfo, { mode: "demo" }> } | null>(null);
  const [loadError, setLoadError] = useState(false);

  const items = cart.items.filter((i) => i.stock > 0);
  const itemsTotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = deliveryChargeFor(itemsTotal);
  const discount = coupon?.discount ?? 0;
  const total = Math.max(0, itemsTotal + delivery - discount);

  useEffect(() => {
    fetch("/api/addresses")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setAddresses(d.addresses);
        const def = d.addresses.find((a: Address) => a.isDefault) ?? d.addresses[0];
        if (def) setAddressId(def.id);
        else setAdding(true);
      })
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    if (!cart.ready) return;
    const code = sessionStorage.getItem("dukan_coupon");
    if (!code || !itemsTotal) return setCoupon(null);
    fetch("/api/coupons/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, itemsTotal }) })
      .then(async (r) => {
        const d = await r.json();
        if (r.ok) setCoupon({ code: d.code, discount: d.discount });
        else {
          setCoupon(null);
          sessionStorage.removeItem("dukan_coupon");
        }
      })
      .catch(() => {});
  }, [cart.ready, itemsTotal]);

  const address = addresses?.find((a) => a.id === addressId);
  const codBlocked = address?.pincode.startsWith("9");

  function success(orderId: string) {
    cart.clear();
    sessionStorage.removeItem("dukan_coupon");
    router.replace(`/order-confirmation/${orderId}`);
  }

  async function placeOrder() {
    setError("");
    setPlacing(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, variantId: i.variantId ?? null, quantity: i.quantity })),
          addressId,
          paymentMethod: method,
          couponCode: coupon?.code ?? "",
        }),
      });
      const d = await r.json();
      if (!r.ok) {
        setError(d.error ?? "We couldn't place your order. Please try again.");
        return;
      }
      const info = d.payment as PaymentInfo;
      if (info.mode === "cod") return success(d.orderId);
      if (info.mode === "demo") return setDemo({ orderId: d.orderId, info });
      const res = await payWithRazorpay(d.orderId, info, method);
      if (res.ok) return success(d.orderId);
      // Order exists but is unpaid: the cart's items are reserved in that order.
      cart.clear();
      toast(res.error ?? "Payment failed.", "error");
      router.replace(`/account/orders/${d.orderId}`);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setPlacing(false);
    }
  }

  async function demoResult(ok: boolean) {
    if (!demo) return;
    const res = ok ? await verifyPayment({ orderId: demo.orderId, demo: true, gatewayOrderId: demo.info.gatewayOrderId }) : await verifyPayment({ orderId: demo.orderId, failed: true });
    const id = demo.orderId;
    setDemo(null);
    if (res.ok) return success(id);
    cart.clear();
    toast(res.error ?? "Payment failed.", "error");
    router.replace(`/account/orders/${id}`);
  }

  if (!cart.ready) return <div className="mx-auto max-w-5xl p-4"><Skeleton className="h-64 w-full" /></div>;
  if (!items.length)
    return (
      <div className="mx-auto max-w-xl p-8 text-center">
        <div className="text-5xl" aria-hidden>🛒</div>
        <h1 className="mt-2 text-xl font-bold">Your cart is empty</h1>
        <p className="mt-1 text-sm text-gray-600">Add some items to your cart before checking out.</p>
        <Link href="/" className="btn-primary mt-4">Continue shopping</Link>
      </div>
    );

  const steps = ["Delivery address", "Payment method", "Review order"];
  return (
    <div className="min-h-screen bg-white">
      <div className="border-b bg-gradient-to-b from-gray-50 to-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="rounded bg-navy px-2"><Logo /></div>
          <h1 className="text-xl font-medium sm:text-2xl">Checkout <span className="text-sm text-gray-500">({items.length} item{items.length !== 1 ? "s" : ""})</span></h1>
          <span className="hidden text-xl text-gray-400 sm:block" aria-label="Secure checkout">🔒</span>
        </div>
      </div>
      <ol className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto px-4 py-3 text-xs sm:text-sm" aria-label="Checkout steps">
        {[...steps, "Place order"].map((s, i) => (
          <li key={s} className="flex shrink-0 items-center gap-2">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${i + 1 < step ? "bg-success text-white" : i + 1 === step ? "bg-accent text-navy" : "bg-gray-200 text-gray-600"}`}>{i + 1 < step ? "✓" : i + 1}</span>
            <span className={i + 1 === step ? "font-bold" : "text-gray-600"}>{s}</span>
            {i < 3 && <span className="text-gray-300" aria-hidden>→</span>}
          </li>
        ))}
      </ol>

      <div className="mx-auto grid max-w-5xl gap-6 px-4 pb-10 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          {/* Step 1 */}
          <section className="rounded-lg border p-4" aria-labelledby="s1">
            <div className="flex items-start justify-between">
              <h2 id="s1" className={`text-lg font-bold ${step === 1 ? "text-deal" : ""}`}>1. Delivery address</h2>
              {step > 1 && <button className="link text-sm" onClick={() => setStep(1)}>Change</button>}
            </div>
            {step > 1 && address && (
              <p className="mt-1 text-sm">{address.fullName}, {address.line1}{address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} {address.pincode}</p>
            )}
            {step === 1 && (
              <div className="mt-3 space-y-3">
                {loadError && <p className="text-sm text-red-600" role="alert">Could not load your addresses. Please refresh the page.</p>}
                {addresses === null && !loadError && <Skeleton className="h-24 w-full" />}
                {addresses && addresses.length > 0 && !adding && (
                  <fieldset className="space-y-2">
                    <legend className="mb-1 text-sm font-semibold">Your addresses</legend>
                    {addresses.map((a) => (
                      <label key={a.id} className={`flex cursor-pointer gap-3 rounded-md border p-3 text-sm ${addressId === a.id ? "border-accent bg-accent-soft" : "border-gray-200"}`}>
                        <input type="radio" name="address" className="mt-1 accent-accent" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                        <span>
                          <b>{a.fullName}</b> {a.isDefault && <span className="ml-1 rounded bg-gray-200 px-1 text-xs">Default</span>}
                          <br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}{a.landmark ? `, ${a.landmark}` : ""}, {a.city}, {a.state} {a.pincode}
                          <br />Phone: {a.mobile}
                        </span>
                      </label>
                    ))}
                  </fieldset>
                )}
                {adding ? (
                  <div className="rounded-md border p-4">
                    <h3 className="mb-3 font-bold">Add a new address</h3>
                    <AddressForm
                      onSaved={(a) => {
                        setAddresses((list) => [a, ...(list ?? []).map((x) => (a.isDefault ? { ...x, isDefault: false } : x))]);
                        setAddressId(a.id);
                        setAdding(false);
                        toast("Address saved");
                      }}
                      onCancel={addresses?.length ? () => setAdding(false) : undefined}
                    />
                  </div>
                ) : (
                  <button className="link text-sm" onClick={() => setAdding(true)}>+ Add a new address</button>
                )}
                {!adding && (
                  <button className="btn-yellow" disabled={!addressId} onClick={() => setStep(2)}>Use this address</button>
                )}
              </div>
            )}
          </section>

          {/* Step 2 */}
          <section className="rounded-lg border p-4" aria-labelledby="s2">
            <div className="flex items-start justify-between">
              <h2 id="s2" className={`text-lg font-bold ${step === 2 ? "text-deal" : step < 2 ? "text-gray-400" : ""}`}>2. Payment method</h2>
              {step > 2 && <button className="link text-sm" onClick={() => setStep(2)}>Change</button>}
            </div>
            {step > 2 && <p className="mt-1 text-sm">{METHODS.find((m) => m.id === method)?.title}</p>}
            {step === 2 && (
              <div className="mt-3 space-y-2">
                {METHODS.map((m) => {
                  const disabled = m.id === "COD" && codBlocked;
                  return (
                    <label key={m.id} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm ${method === m.id ? "border-accent bg-accent-soft" : "border-gray-200"} ${disabled ? "cursor-not-allowed opacity-50" : ""}`}>
                      <input type="radio" name="method" className="mt-1 accent-accent" disabled={disabled} checked={method === m.id} onChange={() => setMethod(m.id)} />
                      <span className="text-xl" aria-hidden>{m.icon}</span>
                      <span><b>{m.title}</b><br /><span className="text-gray-600">{disabled ? "Not available for this PIN code" : m.desc}</span></span>
                    </label>
                  );
                })}
                <p className="text-xs text-gray-500">🔒 Card, UPI and bank details are entered on the secure payment gateway (Razorpay, test mode). Dukan never stores your card details.</p>
                <button className="btn-yellow" onClick={() => setStep(3)}>Use this payment method</button>
              </div>
            )}
          </section>

          {/* Step 3 */}
          <section className="rounded-lg border p-4" aria-labelledby="s3">
            <h2 id="s3" className={`text-lg font-bold ${step === 3 ? "text-deal" : "text-gray-400"}`}>3. Review items and delivery</h2>
            {step === 3 && (
              <div className="mt-3 space-y-3">
                <p className="text-sm font-bold text-success">Arriving in 2–5 business days</p>
                <ul className="divide-y">
                  {items.map((i) => (
                    <li key={i.key} className="flex gap-3 py-3">
                      <div className="relative h-16 w-16 shrink-0"><ProductImg src={i.image} alt={i.title} sizes="64px" /></div>
                      <div className="min-w-0 flex-1 text-sm">
                        <p className="line-clamp-2 font-medium">{i.title}</p>
                        {i.variantLabel && <p className="text-xs text-gray-600">{i.variantLabel}</p>}
                        <p className="text-gray-700">Qty: {i.quantity} · <b>{formatINR(i.price * i.quantity)}</b></p>
                      </div>
                    </li>
                  ))}
                </ul>
                {cart.items.length !== items.length && <p className="text-xs text-deal">Out-of-stock items in your cart were left out of this order.</p>}
                {error && <p className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
                <div className="flex flex-wrap items-center gap-4 rounded-md border bg-gray-50 p-3">
                  <button className="btn-yellow" disabled={placing} onClick={placeOrder}>
                    {placing ? "Placing your order…" : method === "COD" ? "Place your order" : `Pay ${formatINR(total)} & place order`}
                  </button>
                  <p className="text-lg font-bold text-deal">Order total: {formatINR(total)}</p>
                </div>
                <p className="text-xs text-gray-500">By placing your order, you agree to Dukan&apos;s Conditions of Use &amp; Sale and Privacy Notice.</p>
                <p className="rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900" role="note">
                  Demo store: payments run in test mode only. No real orders, payments or deliveries are made.
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className="h-fit space-y-2 rounded-lg border p-4 text-sm lg:sticky lg:top-4" aria-label="Order summary">
          <h2 className="mb-2 text-lg font-bold">Order Summary</h2>
          <div className="flex justify-between"><span>Items:</span><span>{formatINR(itemsTotal)}</span></div>
          <div className="flex justify-between"><span>Delivery:</span><span>{delivery ? formatINR(delivery) : <span className="text-success">FREE</span>}</span></div>
          {discount > 0 && <div className="flex justify-between text-success"><span>Discount ({coupon?.code}):</span><span>−{formatINR(discount)}</span></div>}
          <div className="flex justify-between border-t pt-2 text-lg font-bold text-deal"><span>Order Total:</span><span>{formatINR(total)}</span></div>
          <Link href="/cart" className="link block pt-2 text-xs">← Back to cart</Link>
        </aside>
      </div>
      {demo && <DemoGateway amount={demo.info.amount} method={method} onResult={demoResult} />}
    </div>
  );
}
