"use client";
import { useState } from "react";
import { INDIAN_STATES } from "@/lib/states";
import { addressSchema, type AddressInput } from "@/lib/validators";

export type Address = AddressInput & { id: string; isDefault: boolean };

const empty: AddressInput = { fullName: "", mobile: "", pincode: "", line1: "", line2: "", landmark: "", city: "", state: "", isDefault: false };

export function AddressForm({ initial, onSaved, onCancel, submitLabel = "Use this address" }: { initial?: Address; onSaved: (a: Address) => void; onCancel?: () => void; submitLabel?: string }) {
  const [v, setV] = useState<AddressInput>(initial ? { ...empty, ...initial, line2: initial.line2 ?? "", landmark: initial.landmark ?? "" } : empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof AddressInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const val = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setV((s) => ({ ...s, [k]: val }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  async function lookupPin(pin: string) {
    if (!/^[1-9]\d{5}$/.test(pin)) return;
    const r = await fetch(`/api/pincode?pin=${pin}`);
    if (!r.ok) setErrors((e) => ({ ...e, pincode: "We don't deliver to this PIN code yet." }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const parsed = addressSchema.safeParse(v);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
      setErrors(errs);
      document.getElementById(`addr-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    const r = await fetch(initial ? `/api/addresses/${initial.id}` : "/api/addresses", {
      method: initial ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return setServerError(d.error ?? "Could not save the address.");
    onSaved(d.address);
  }

  const field = (k: keyof AddressInput, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`addr-${k}`} className="label">{label}</label>
      <input
        id={`addr-${k}`}
        className={`input ${errors[k] ? "!border-red-500" : ""}`}
        value={String(v[k] ?? "")}
        onChange={set(k)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `addr-${k}-err` : undefined}
        {...props}
      />
      {errors[k] && <p id={`addr-${k}-err`} className="mt-1 text-xs text-red-600">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      {field("fullName", "Full name (first and last name)", { autoComplete: "name" })}
      <div className="grid gap-3 sm:grid-cols-2">
        {field("mobile", "Mobile number", { inputMode: "numeric", maxLength: 10, autoComplete: "tel-national", placeholder: "10-digit mobile number" })}
        {field("pincode", "PIN code", { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code", placeholder: "6-digit PIN code", onBlur: (e) => lookupPin(e.target.value) })}
      </div>
      {field("line1", "Flat, House no., Building, Company, Apartment", { autoComplete: "address-line1" })}
      {field("line2", "Area, Street, Sector, Village (optional)", { autoComplete: "address-line2" })}
      {field("landmark", "Landmark (optional)", { placeholder: "E.g. near Apollo Hospital" })}
      <div className="grid gap-3 sm:grid-cols-2">
        {field("city", "Town/City", { autoComplete: "address-level2" })}
        <div>
          <label htmlFor="addr-state" className="label">State</label>
          <select id="addr-state" className={`input ${errors.state ? "!border-red-500" : ""}`} value={v.state} onChange={set("state")} aria-invalid={!!errors.state}>
            <option value="">Choose a state</option>
            {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-link" checked={!!v.isDefault} onChange={set("isDefault")} /> Make this my default address
      </label>
      {serverError && <p className="text-sm text-red-600" role="alert">{serverError}</p>}
      <div className="flex gap-2">
        <button className="btn-yellow" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
        {onCancel && <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
