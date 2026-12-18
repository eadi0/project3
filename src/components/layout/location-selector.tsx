"use client";
import { useEffect, useState } from "react";
import { getLocation, setLocation, type Loc } from "@/lib/client-store";
import { useToast } from "@/components/ui/toast";

export function LocationSelector({ compact = false }: { compact?: boolean }) {
  const [loc, setLoc] = useState<Loc | null>(null);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    setLoc(getLocation());
    const h = () => setLoc(getLocation());
    window.addEventListener("dukan:location", h);
    return () => window.removeEventListener("dukan:location", h);
  }, []);

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/pincode?pin=${encodeURIComponent(pin)}`);
    const d = await res.json();
    if (!res.ok) return setError(d.error ?? "Please enter a valid 6-digit PIN code.");
    setLocation({ pincode: pin, city: d.city });
    setOpen(false);
    toast(`Delivery location set to ${d.city} ${pin}`);
  }

  const label = loc ? `${loc.city} ${loc.pincode}` : "Select your location";
  return (
    <>
      <button onClick={() => setOpen(true)} className={`flex items-center gap-1 rounded px-1 py-1 text-left leading-tight hover:ring-1 hover:ring-white ${compact ? "text-xs" : ""}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
        {compact ? (
          <span>Deliver to <b>{label}</b></span>
        ) : (
          <span>
            <span className="block text-xs text-gray-300">Deliver to</span>
            <span className="block max-w-[130px] truncate text-sm font-bold">{label}</span>
          </span>
        )}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="loc-title" onClick={() => setOpen(false)}>
          <form onSubmit={apply} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm overflow-hidden rounded-lg bg-white text-gray-900 shadow-xl">
            <div className="flex items-center justify-between bg-gray-100 px-4 py-3">
              <h2 id="loc-title" className="font-bold">Choose your location</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="text-xl">×</button>
            </div>
            <div className="space-y-3 p-4">
              <p className="text-xs text-gray-600">Delivery options and delivery speeds may vary for different locations.</p>
              <label htmlFor="pin-input" className="label">Enter an Indian PIN code</label>
              <div className="flex gap-2">
                <input id="pin-input" autoFocus inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} className="input" placeholder="e.g. 110001" />
                <button className="btn-secondary">Apply</button>
              </div>
              {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
            </div>
          </form>
        </div>
      )}
    </>
  );
}
