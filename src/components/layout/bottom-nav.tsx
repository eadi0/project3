"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";

const items = [
  { href: "/", label: "Home", d: "M3 11 12 3l9 8v10h-6v-6H9v6H3z" },
  { href: "/deals", label: "Deals", d: "M20 12 12 20 4 12V4h8zM8 8h.01" },
  { href: "/account", label: "You", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0" },
  { href: "/cart", label: "Cart", d: "M3 4h3l3 12h10l2-8H7M10 20h.01M18 20h.01" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  if (pathname.startsWith("/admin")) return null;
  return (
    <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map((it) => {
        const active = it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] ${active ? "text-link" : "text-gray-700"}`}>
            {active && <span className="absolute top-0 h-1 w-10 rounded-b bg-link" />}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={it.d} /></svg>
            {it.label}
            {it.label === "Cart" && count > 0 && (
              <span className="absolute right-[calc(50%-20px)] top-1 rounded-full bg-accent px-1.5 text-[10px] font-bold text-navy">{count}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
