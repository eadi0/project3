import { formatINR } from "@/lib/format";
import { FREE_DELIVERY_THRESHOLD } from "@/lib/pricing";

export function FreeDeliveryBar({ subtotal }: { subtotal: number }) {
  const left = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);
  return (
    <div className="text-sm">
      <div className="mb-1 h-2 overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuemin={0} aria-valuemax={FREE_DELIVERY_THRESHOLD} aria-valuenow={Math.min(subtotal, FREE_DELIVERY_THRESHOLD)} aria-label="Progress to free delivery">
        <div className={`h-full rounded-full transition-all ${left ? "bg-accent" : "bg-success"}`} style={{ width: `${pct}%` }} />
      </div>
      {left ? (
        <p>Add <b className="text-deal">{formatINR(left)}</b> more for <b>FREE delivery</b>.</p>
      ) : (
        <p className="text-success">✓ Your order is eligible for <b>FREE delivery</b>.</p>
      )}
    </div>
  );
}
