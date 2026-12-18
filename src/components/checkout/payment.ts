"use client";
// Client-side helpers for opening the payment gateway.
export type GatewayPayment = { gatewayOrderId: string; amount: number; currency: string; key?: string; orderNumber: string; prefill: { name?: string | null; email?: string | null; contact?: string } };
export type PaymentInfo = { mode: "cod" } | ({ mode: "razorpay" } & GatewayPayment) | ({ mode: "demo" } & GatewayPayment);

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: (r: unknown) => void) => void };
  }
}

export function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export async function verifyPayment(body: Record<string, unknown>) {
  const r = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json();
  return { ok: r.ok, error: d.error as string | undefined };
}

/** Opens Razorpay Checkout. Resolves true on verified payment, false on failure/dismiss. */
export async function payWithRazorpay(orderId: string, p: Extract<PaymentInfo, { mode: "razorpay" }>, method: string): Promise<{ ok: boolean; error?: string }> {
  const loaded = await loadRazorpay();
  if (!loaded || !window.Razorpay) return { ok: false, error: "Could not load the payment gateway. Check your connection and try again." };
  return new Promise((resolve) => {
    const rzp = new window.Razorpay!({
      key: p.key,
      amount: p.amount,
      currency: p.currency,
      name: "Dukan",
      description: `Order #${p.orderNumber}`,
      order_id: p.gatewayOrderId,
      prefill: { ...p.prefill, method: method === "NETBANKING" ? "netbanking" : method.toLowerCase() },
      theme: { color: "#FF9900" },
      handler: async (resp: Record<string, string>) => resolve(await verifyPayment({ orderId, ...resp })),
      modal: { ondismiss: () => resolve({ ok: false, error: "Payment was cancelled. Your order is saved — you can complete payment from Your Orders." }) },
    });
    rzp.on("payment.failed", async () => {
      await verifyPayment({ orderId, failed: true });
    });
    rzp.open();
  });
}
