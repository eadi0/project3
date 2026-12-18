"use client";
export function QtyStepper({ value, max, onChange, onDelete }: { value: number; max: number; onChange: (n: number) => void; onDelete: () => void }) {
  return (
    <div className="inline-flex items-center overflow-hidden rounded-full border-2 border-accent-light text-sm">
      <button type="button" onClick={() => (value <= 1 ? onDelete() : onChange(value - 1))} aria-label={value <= 1 ? "Delete item" : "Decrease quantity"} className="px-3 py-1 hover:bg-gray-100">
        {value <= 1 ? "🗑" : "−"}
      </button>
      <span className="min-w-8 text-center font-bold" aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity" className="px-3 py-1 hover:bg-gray-100 disabled:opacity-40">+</button>
    </div>
  );
}
