"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import type { NavCategory } from "./header";

type Suggestion = { type: "product" | "category" | "brand"; label: string; href: string; sub?: string };

export function SearchBar({ categories }: { categories: NavCategory[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (pathname === "/search") {
      setQ(params.get("q") ?? "");
      setCat(params.get("category") ?? "");
    }
  }, [pathname, params]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search/suggest?q=${encodeURIComponent(term)}&category=${cat}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => {
          setItems(d.suggestions ?? []);
          setActive(-1);
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, cat]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setOpen(false);
    if (active >= 0 && items[active]) return router.push(items[active].href);
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (cat) sp.set("category", cat);
    router.push(`/search?${sp.toString()}`);
  }

  function onKey(e: React.KeyboardEvent) {
    if (!open || !items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
    } else if (e.key === "Escape") setOpen(false);
  }

  return (
    <form ref={boxRef} onSubmit={submit} role="search" className="relative flex h-10 w-full rounded-md focus-within:ring-[3px] focus-within:ring-accent">
      <label htmlFor="search-cat" className="sr-only">Search in category</label>
      <select
        id="search-cat"
        value={cat}
        onChange={(e) => setCat(e.target.value)}
        className="hidden max-w-[140px] cursor-pointer rounded-l-md border-r border-gray-300 bg-gray-100 px-2 text-xs text-gray-700 hover:bg-gray-200 sm:block"
      >
        <option value="">All</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>{c.name}</option>
        ))}
      </select>
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
        type="search"
        placeholder="Search Dukan"
        aria-label="Search Dukan"
        aria-autocomplete="list"
        aria-controls="search-suggestions"
        aria-expanded={open && items.length > 0}
        role="combobox"
        className="min-w-0 flex-1 rounded-l-md px-3 text-[15px] text-gray-900 outline-none sm:rounded-none"
      />
      <button type="submit" aria-label="Search" className="flex w-12 items-center justify-center rounded-r-md bg-accent-light text-navy hover:bg-accent">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </button>
      {open && items.length > 0 && (
        <ul id="search-suggestions" role="listbox" className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-md bg-white py-1 text-gray-900 shadow-xl">
          {items.map((s, i) => (
            <li key={s.href + i} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => {
                  setOpen(false);
                  router.push(s.href);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${i === active ? "bg-gray-100" : ""}`}
              >
                <span className="text-gray-400" aria-hidden>{s.type === "product" ? "🔍" : s.type === "category" ? "📂" : "🏷️"}</span>
                <span className="line-clamp-1 flex-1">{s.label}</span>
                {s.sub && <span className="text-xs text-gray-500">{s.sub}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
