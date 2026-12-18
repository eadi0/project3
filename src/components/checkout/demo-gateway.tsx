"use client";
import { useState } from "react";
import { formatINR } from "@/lib/format";

/** Stand-in for the payment gateway when no Razorpay test keys are configured.
 *  No card/UPI details are collected — it only simulates the outcome. */
export function DemoGateway({ amount, method, onResult }: { amount: number; method: string; onResult: (success: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const label = method === "CARD" ? "Card" : method === "UPI" ? "UPI" : "Net Banking";
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="demo-gw-title">
      <div className="w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="bg-navy px-5 py-4 text-white">
          <p className="text-xs uppercase tracking-wide text-accent">Test mode</p>
          <h2 id="demo-gw-title" className="text-lg font-bold">Dukan Secure Payment</h2>
        </div>
        <div className="space-y-4 p-5 text-sm">
          <p>Amount payable: <b className="text-lg">{formatINR(amount / 100)}</b></p>
          <p>Payment method: <b>{label}</b></p>
          <p className="rounded bg-amber-50 p-3 text-xs text-amber-900">
            Razorpay test keys are not configured, so this simulator stands in for the gateway. No real payment details are requested or stored.
            Add <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> to use Razorpay test mode.
          </p>
          <button className="btn-yellow w-full" disabled={busy} onClick={() => { setBusy(true); onResult(true); }}>
            {busy ? "Processing…" : `Simulate successful payment`}
          </button>
          <button className="btn-secondary w-full" disabled={busy} onClick={() => onResult(false)}>Simulate failed payment</button>
        </div>
      </div>
    </div>
  );
}
