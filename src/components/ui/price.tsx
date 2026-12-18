import { discountPercent, formatINR } from "@/lib/format";

export function Price({ price, mrp, size = "md", showSave = false }: { price: number; mrp: number; size?: "sm" | "md" | "lg"; showSave?: boolean }) {
  const off = discountPercent(price, mrp);
  const big = size === "lg" ? "text-3xl" : size === "md" ? "text-xl" : "text-base";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      {off > 0 && size === "lg" && <span className="text-2xl font-light text-deal">-{off}%</span>}
      <span className={`${big} font-medium text-gray-900`}>
        <span className="align-top text-[0.6em]">₹</span>
        {Math.round(price).toLocaleString("en-IN")}
      </span>
      {off > 0 && (
        <span className="text-xs text-gray-600">
          M.R.P: <s>{formatINR(mrp)}</s>
        </span>
      )}
      {off > 0 && size !== "lg" && <span className="text-xs font-semibold text-deal">({off}% off)</span>}
      {showSave && off > 0 && <span className="w-full text-sm text-success">You save {formatINR(mrp - price)}</span>}
    </div>
  );
}
