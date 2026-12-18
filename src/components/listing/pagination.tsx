import Link from "next/link";

export function Pagination({ page, pages, basePath, params }: { page: number; pages: number; basePath: string; params: Record<string, string> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams(params);
    p > 1 ? sp.set("page", String(p)) : sp.delete("page");
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const nums: (number | "…")[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  const base = "flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm";
  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-center gap-1">
      {page > 1 ? <Link className={`${base} bg-white hover:bg-gray-50`} href={href(page - 1)} rel="prev">‹ Previous</Link> : <span className={`${base} text-gray-400`}>‹ Previous</span>}
      {nums.map((n, i) =>
        n === "…" ? (
          <span key={`e${i}`} className="px-2 text-gray-500">…</span>
        ) : (
          <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined} className={`${base} ${n === page ? "border-gray-900 bg-white font-bold" : "border-transparent hover:bg-white"}`}>
            {n}
          </Link>
        )
      )}
      {page < pages ? <Link className={`${base} bg-white hover:bg-gray-50`} href={href(page + 1)} rel="next">Next ›</Link> : <span className={`${base} text-gray-400`}>Next ›</span>}
    </nav>
  );
}
