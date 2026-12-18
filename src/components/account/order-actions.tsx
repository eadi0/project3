"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { DemoGateway } from "@/components/checkout/demo-gateway";
import { payWithRazorpay, verifyPayment, type PaymentInfo } from "@/components/checkout/payment";

export function OrderActions({ orderId, canCancel, canReturn, needsPayment, paymentMethod }: { orderId: string; canCancel: boolean; canReturn: boolean; needsPayment: boolean; paymentMethod: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode] = useState<"none" | "cancel" | "return">("none");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [demo, setDemo] = useState<Extract<PaymentInfo, { mode: "demo" }> | null>(null);

  async function act(kind: "cancel" | "return") {
    setError("");
    if (!reason) return setError("Please choose a reason.");
    setBusy(true);
    const r = await fetch(`/api/orders/${orderId}/${kind}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setError(d.error ?? "Something went wrong.");
    toast(kind === "cancel" ? "Your order has been cancelled." : "Return requested. We'll arrange a pickup soon.");
    setMode("none");
    router.refresh();
  }

  async function pay() {
    setBusy(true);
    const r = await fetch(`/api/orders/${orderId}/pay`, { method: "POST" });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return toast(d.error ?? "Could not start payment.", "error");
    const info = d.payment as PaymentInfo;
    if (info.mode === "demo") return setDemo(info);
    if (info.mode === "razorpay") {
      const res = await payWithRazorpay(orderId, info, paymentMethod);
      if (res.ok) {
        toast("Payment successful!");
        router.push(`/order-confirmation/${orderId}`);
      } else toast(res.error ?? "Payment failed.", "error");
    }
  }

  const reasons = mode === "cancel"
    ? ["Ordered by mistake", "Found a better price elsewhere", "Delivery is taking too long", "Want to change the address or payment method", "Other"]
    : ["Item damaged or defective", "Wrong item received", "Item doesn't match the description", "Size or fit issue", "No longer needed"];

  return (
    <div id="actions" className="space-y-3">
      <div className="flex flex-col gap-2">
        {needsPayment && <button className="btn-yellow" onClick={pay} disabled={busy}>Complete payment</button>}
        <a href={`/api/orders/${orderId}/invoice`} className="btn-secondary">Download invoice (PDF)</a>
        {canCancel && <button className="btn-secondary" onClick={() => setMode("cancel")}>Cancel order</button>}
        {canReturn && <button className="btn-secondary" onClick={() => setMode("return")}>Return or replace items</button>}
      </div>
      {mode !== "none" && (
        <div className="space-y-2 rounded-md border bg-gray-50 p-3 text-sm">
          <label htmlFor="reason" className="label">{mode === "cancel" ? "Reason for cancellation" : "Reason for return"}</label>
          <select id="reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="">Choose a reason</option>
            {reasons.map((r) => <option key={r}>{r}</option>)}
          </select>
          {mode === "return" && <p className="text-xs text-gray-600">Refund will be issued to your original payment method after pickup (COD orders are refunded to your bank account).</p>}
          {error && <p className="text-red-600" role="alert">{error}</p>}
          <div className="flex gap-2">
            <button className={mode === "cancel" ? "btn-danger" : "btn-primary"} disabled={busy} onClick={() => act(mode)}>{busy ? "Please wait…" : mode === "cancel" ? "Confirm cancellation" : "Request return"}</button>
            <button className="btn-secondary" onClick={() => setMode("none")}>Keep order</button>
          </div>
        </div>
      )}
      {demo && (
        <DemoGateway
          amount={demo.amount}
          method={paymentMethod}
          onResult={async (ok) => {
            const res = ok ? await verifyPayment({ orderId, demo: true, gatewayOrderId: demo.gatewayOrderId }) : await verifyPayment({ orderId, failed: true });
            setDemo(null);
            if (res.ok) {
              toast("Payment successful!");
              router.push(`/order-confirmation/${orderId}`);
            } else toast(res.error ?? "Payment failed.", "error");
          }}
        />
      )}
    </div>
  );
}
