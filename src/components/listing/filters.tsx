"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Stars } from "@/components/ui/stars";
import { formatINR } from "@/lib/format";
import { swatchColor } from "@/lib/attributes";

type Props = {
  categories: { name: string; slug: string }[];
  brands: { name: string; count: number }[];
  priceRange: { min: number; max: number };
  facets?: { key: string; param: string; values: { value: string; count: number }[] }[];
  lockedCategory?: string;
};

export function Filters(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-secondary mb-3 w-full lg:hidden">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 5h18M6 12h12M10 19h4" /></svg>
        Filters
      </button>
      <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filters">
        <FilterBody {...props} />
      </aside>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm animate-slide-in overflow-y-auto bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setOpen(false)} className="btn-primary !py-1">Show results</button>
            </div>
            <FilterBody {...props} />
          </div>
        </div>
      )}
    </>
  );
}

function FilterBody({ categories, brands, priceRange, facets = [], lockedCategory }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const lo = priceRange.min;
  const hi = Math.max(priceRange.max, lo + 1);
  const [min, setMin] = useState(Number(sp.get("minPrice") ?? lo));
  const [max, setMax] = useState(Number(sp.get("maxPrice") ?? hi));

  useEffect(() => {
    setMin(Number(sp.get("minPrice") ?? lo));
    setMax(Number(sp.get("maxPrice") ?? hi));
  }, [sp, lo, hi]);

  function update(mut: (p: URLSearchParams) => void) {
    const p = new URLSearchParams(sp.toString());
    mut(p);
    p.delete("page");
    start(() => router.push(`${pathname}?${p.toString()}`, { scroll: false }));
  }
  const setParam = (k: string, v: string | null) => update((p) => (v ? p.set(k, v) : p.delete(k)));
  const selectedBrands = (sp.get("brand") ?? "").split(",").filter(Boolean);
  const filterParams = ["brand", "minPrice", "maxPrice", "rating", "discount", "inStock", "sub", ...facets.map((f) => f.param), ...(lockedCategory ? [] : ["category"])];
  const anyActive = filterParams.some((k) => sp.has(k));

  const h = "mb-2 text-sm font-bold text-gray-900";
  const opt = (active: boolean) => `block w-full rounded px-1 py-0.5 text-left text-sm hover:text-deal ${active ? "font-bold text-gray-900" : "text-gray-700"}`;

  return (
    <div className={`space-y-5 ${pending ? "opacity-60" : ""}`}>
      {anyActive && (
        <button className="link text-sm" onClick={() => update((p) => [...filterParams, ...[...p.keys()].filter((k) => k.startsWith("f_"))].forEach((k) => p.delete(k)))}>
          ✕ Clear all filters
        </button>
      )}
      {!lockedCategory && (
        <div>
          <h3 className={h}>Category</h3>
          <button className={opt(!sp.get("category"))} onClick={() => setParam("category", null)}>All Categories</button>
          {categories.map((c) => (
            <button key={c.slug} className={opt(sp.get("category") === c.slug)} onClick={() => update((p) => { p.set("category", c.slug); p.delete("sub"); [...p.keys()].filter((k) => k.startsWith("f_")).forEach((k) => p.delete(k)); })}>
              {c.name}
            </button>
          ))}
        </div>
      )}
      {facets.map((f) => {
        const selected = (sp.get(f.param) ?? "").split("|").filter(Boolean);
        return (
          <div key={f.key}>
            <h3 className={h}>{f.key}</h3>
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {f.values.map(({ value, count }) => {
                const on = selected.includes(value);
                const sw = f.key === "Colour" ? swatchColor(value) : null;
                return (
                  <label key={value} className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => {
                        const next = on ? selected.filter((x) => x !== value) : [...selected, value];
                        setParam(f.param, next.length ? next.join("|") : null);
                      }}
                      className="h-4 w-4 accent-link"
                    />
                    {f.key === "Colour" && <span className="h-4 w-4 shrink-0 rounded-full border border-gray-300" style={{ background: sw ?? "conic-gradient(#f87171,#facc15,#4ade80,#60a5fa,#c084fc,#f87171)" }} aria-hidden />}
                    {f.key === "Diet" && <VegMark veg={value === "Veg" || value === "Vegan"} />}
                    <span className="min-w-0 truncate">{value}</span> <span className="text-xs text-gray-500">({count})</span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
      <div>
        <h3 className={h}>Customer Review</h3>
        {[4, 3, 2, 1].map((r) => (
          <button key={r} className={`${opt(sp.get("rating") === String(r))} flex items-center gap-1`} onClick={() => setParam("rating", sp.get("rating") === String(r) ? null : String(r))}>
            <Stars rating={r} size={16} /> <span>&amp; Up</span>
          </button>
        ))}
      </div>
      <div>
        <h3 className={h}>Price</h3>
        <p className="mb-2 text-sm text-gray-800">{formatINR(min)} – {formatINR(max)}{max >= hi ? "+" : ""}</p>
        <div className="relative h-6">
          <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded bg-gray-200" />
          <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded bg-link" style={{ left: `${((min - lo) / (hi - lo)) * 100}%`, right: `${100 - ((max - lo) / (hi - lo)) * 100}%` }} />
          <input aria-label="Minimum price" type="range" min={lo} max={hi} step={Math.max(1, Math.round((hi - lo) / 100))} value={min} onChange={(e) => setMin(Math.min(Number(e.target.value), max))} className="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent" />
          <input aria-label="Maximum price" type="range" min={lo} max={hi} step={Math.max(1, Math.round((hi - lo) / 100))} value={max} onChange={(e) => setMax(Math.max(Number(e.target.value), min))} className="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent" />
        </div>
        <button
          className="btn-secondary mt-2 !px-3 !py-1 text-xs"
          onClick={() =>
            update((p) => {
              min > lo ? p.set("minPrice", String(min)) : p.delete("minPrice");
              max < hi ? p.set("maxPrice", String(max)) : p.delete("maxPrice");
            })
          }
        >
          Go
        </button>
        <div className="mt-2 space-y-0.5">
          {[[0, 499], [500, 999], [1000, 4999], [5000, 19999], [20000, null]].map(([a, b]) => (
            <button key={a} className={opt(sp.get("minPrice") === String(a) && (b ? sp.get("maxPrice") === String(b) : !sp.get("maxPrice")))} onClick={() => update((p) => { a ? p.set("minPrice", String(a)) : p.delete("minPrice"); b ? p.set("maxPrice", String(b)) : p.delete("maxPrice"); })}>
              {b ? (a ? `${formatINR(a!)} – ${formatINR(b)}` : `Under ${formatINR(b + 1)}`) : `Over ${formatINR(a!)}`}
            </button>
          ))}
        </div>
      </div>
      {brands.length > 0 && (
        <div>
          <h3 className={h}>Brand</h3>
          <div className="max-h-60 space-y-1 overflow-y-auto">
            {brands.map((b) => {
              const on = selectedBrands.includes(b.name);
              return (
                <label key={b.name} className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => {
                      const next = on ? selectedBrands.filter((x) => x !== b.name) : [...selectedBrands, b.name];
                      setParam("brand", next.length ? next.join(",") : null);
                    }}
                    className="h-4 w-4 accent-link"
                  />
                  {b.name} <span className="text-xs text-gray-500">({b.count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
      <div>
        <h3 className={h}>Discount</h3>
        {[10, 25, 35, 50, 60].map((d) => (
          <button key={d} className={opt(sp.get("discount") === String(d))} onClick={() => setParam("discount", sp.get("discount") === String(d) ? null : String(d))}>
            {d}% Off or more
          </button>
        ))}
      </div>
      <div>
        <h3 className={h}>Availability</h3>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
          <input type="checkbox" className="h-4 w-4 accent-link" checked={sp.get("inStock") === "1"} onChange={(e) => setParam("inStock", e.target.checked ? "1" : null)} />
          Include in-stock items only
        </label>
      </div>
    </div>
  );
}

/** The Indian veg (green) / non-veg (brown) food mark. */
export function VegMark({ veg, size = 14 }: { veg: boolean; size?: number }) {
  const c = veg ? "#16a34a" : "#92400e";
  return (
    <span role="img" aria-label={veg ? "Vegetarian" : "Non-vegetarian"} className="inline-flex shrink-0 items-center justify-center border-2 bg-white" style={{ width: size, height: size, borderColor: c }}>
      <span className="rounded-full" style={{ width: size / 2.2, height: size / 2.2, background: c }} />
    </span>
  );
}
