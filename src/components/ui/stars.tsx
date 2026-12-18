export function Stars({ rating, size = 14, className = "" }: { rating: number; size?: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <span className={`relative inline-block leading-none ${className}`} style={{ fontSize: size }} role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="text-gray-300" aria-hidden>★★★★★</span>
      <span className="absolute inset-0 overflow-hidden whitespace-nowrap text-accent" style={{ width: `${pct}%` }} aria-hidden>
        ★★★★★
      </span>
    </span>
  );
}
