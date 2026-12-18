"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/account/auth-shell";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    const r = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setError(d.error);
    setDone(true);
  }
  if (!token) return <p className="text-sm text-red-600">This reset link is invalid. <Link href="/forgot-password" className="link">Request a new one</Link>.</p>;
  if (done) return <p className="text-sm">✅ Your password has been changed. <Link href="/signin" className="link">Sign in</Link></p>;
  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label htmlFor="pw" className="label">New password</label>
        <input id="pw" type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        <p className="mt-1 text-xs text-gray-500">At least 8 characters, with a letter and a number.</p>
      </div>
      <div>
        <label htmlFor="pw2" className="label">Re-enter new password</label>
        <input id="pw2" type="password" autoComplete="new-password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button className="btn-yellow w-full" disabled={busy}>{busy ? "Saving…" : "Save changes and sign in"}</button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Create new password">
      <Suspense><ResetForm /></Suspense>
    </AuthShell>
  );
}
