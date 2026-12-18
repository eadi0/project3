"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/account/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await fetch("/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setError(d.error);
    setSent(true);
  }
  return (
    <AuthShell title="Password assistance" footer={<Link href="/signin" className="link">Back to sign in</Link>}>
      {sent ? (
        <div role="status" className="space-y-2 text-sm">
          <p className="font-semibold text-success">Check your email</p>
          <p>If an account exists for <b>{email}</b>, we&apos;ve sent a link to reset your password. The link is valid for 1 hour.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <p className="text-sm">Enter the email address associated with your Dukan account.</p>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
          <button className="btn-yellow w-full" disabled={busy}>{busy ? "Sending…" : "Continue"}</button>
        </form>
      )}
    </AuthShell>
  );
}
