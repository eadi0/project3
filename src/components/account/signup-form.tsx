"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { signUpSchema } from "@/lib/validators";
import { useToast } from "@/components/ui/toast";

export function SignUpForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [v, setV] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = signUpSchema.safeParse(v);
    const errs: Record<string, string> = {};
    if (!parsed.success) for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
    if (v.password !== v.confirm) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const d = await r.json();
    if (!r.ok) {
      setBusy(false);
      return setError(d.error ?? "Could not create your account.");
    }
    await signIn("credentials", { email: v.email, password: v.password, redirect: false });
    toast("Welcome to Dukan! Your account has been created.");
    router.replace("/");
    router.refresh();
  }

  const f = (k: keyof typeof v, label: string, type = "text", auto = "", hint = "") => (
    <div>
      <label htmlFor={k} className="label">{label}</label>
      <input id={k} type={type} autoComplete={auto} className={`input ${errors[k] ? "!border-red-500" : ""}`} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} aria-invalid={!!errors[k]} />
      {errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      {f("name", "Your name", "text", "name")}
      {f("email", "Email", "email", "email")}
      {f("password", "Password", "password", "new-password", "At least 8 characters, with a letter and a number.")}
      {f("confirm", "Re-enter password", "password", "new-password")}
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button className="btn-yellow w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      {googleEnabled && (
        <button type="button" onClick={() => signIn("google", { callbackUrl: "/" })} className="btn-secondary w-full">Sign up with Google</button>
      )}
    </form>
  );
}
