"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavCategory } from "./header";

const subHref = (slug: string, sub?: string) => `/category/${slug}${sub ? `?sub=${encodeURIComponent(sub)}` : ""}`;

/** Desktop "Shop by Category" mega-menu: every category with its subcategories. */
export function MegaMenu({ categories }: { categories: NavCategory[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const click = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", click);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("mousedown", click);
    };
  }, [open]);

  const enter = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), 120);
  };
  const leave = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 200);
  };

  return (
    <div ref={ref} className="hidden md:block" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mega-menu"
        className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-2 py-1 hover:ring-1 hover:ring-white"
      >
        Shop by Category <span aria-hidden className={`text-[10px] transition ${open ? "rotate-180" : ""}`}>▼</span>
      </button>
      {open && (
        <div id="mega-menu" className="absolute inset-x-0 top-full z-50 border-t border-white/10 bg-white text-gray-900 shadow-2xl">
          <div className="mx-auto grid max-h-[calc(100vh-8rem)] max-w-[1500px] grid-cols-3 gap-x-6 gap-y-4 overflow-y-auto px-6 py-4 lg:grid-cols-6">
            {categories.map((c) => (
              <div key={c.slug}>
                <Link href={subHref(c.slug)} onClick={() => setOpen(false)} className="mb-1.5 flex items-center gap-1.5 text-sm font-bold hover:text-deal">
                  <span aria-hidden>{c.icon}</span> {c.name}
                </Link>
                <ul className="space-y-1">
                  {c.subcategories.map((s) => (
                    <li key={s}>
                      <Link href={subHref(c.slug, s)} onClick={() => setOpen(false)} className="text-sm text-gray-600 hover:text-deal hover:underline">
                        {s}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
