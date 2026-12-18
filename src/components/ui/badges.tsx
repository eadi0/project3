import { BADGE_STYLE, productBadges } from "@/lib/attributes";

type P = Parameters<typeof productBadges>[0];

/** Product badges such as "Best Seller" and "Deal of the Day". `max` limits how many are shown. */
export function Badges({ p, max = 5, className = "" }: { p: P; max?: number; className?: string }) {
  const list = productBadges(p).slice(0, max);
  if (!list.length) return null;
  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {list.map((b) => (
        <span key={b} className={`rounded px-1.5 py-0.5 text-[11px] font-semibold leading-tight ${BADGE_STYLE[b] ?? "bg-gray-200 text-gray-800"}`}>
          {b === "Dukan's Choice" ? <><span className="text-accent">Dukan&apos;s</span> Choice</> : b}
        </span>
      ))}
    </div>
  );
}
