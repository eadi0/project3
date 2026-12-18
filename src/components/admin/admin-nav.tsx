"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/admin", "📊", "Overview"],
  ["/admin/products", "📦", "Products"],
  ["/admin/orders", "🧾", "Orders"],
  ["/admin/users", "👥", "Users"],
  ["/admin/reviews", "⭐", "Reviews & Q&A"],
  ["/admin/coupons", "🏷️", "Coupons"],
  ["/admin/banners", "🖼️", "Banners"],
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto rounded-lg bg-navy p-2 text-sm text-white lg:sticky lg:top-4 lg:h-fit lg:w-56 lg:flex-col">
      <p className="hidden px-3 py-2 text-xs font-bold uppercase tracking-wide text-accent lg:block">Dukan Admin</p>
      {links.map(([href, icon, label]) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 ${active ? "bg-accent font-semibold text-navy" : "hover:bg-white/10"}`}>
            <span aria-hidden>{icon}</span>{label}
          </Link>
        );
      })}
      <Link href="/" className="hidden rounded-md px-3 py-2 text-gray-300 hover:bg-white/10 lg:block">← Back to store</Link>
    </nav>
  );
}
