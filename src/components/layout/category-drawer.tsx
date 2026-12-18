"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import type { NavCategory } from "./header";

export function CategoryDrawer({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: NavCategory[] }) {
  const { data } = useSession();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  const link = "block px-6 py-3 text-sm text-gray-800 hover:bg-gray-100";
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="All categories">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm animate-slide-in flex-col bg-white">
        <div className="flex items-center gap-2 bg-navy-light px-6 py-4 text-lg font-bold text-white">
          <span aria-hidden>👤</span> Hello, {data?.user?.name?.split(" ")[0] ?? "sign in"}
          <button ref={closeRef} onClick={onClose} aria-label="Close menu" className="ml-auto text-2xl">×</button>
        </div>
        <nav className="flex-1 overflow-y-auto py-2" onClick={onClose}>
          <p className="px-6 py-2 text-lg font-bold">Trending</p>
          <Link className={link} href="/best-sellers">Best Sellers</Link>
          <Link className={link} href="/new-arrivals">New Arrivals</Link>
          <Link className={link} href="/deals">Today&apos;s Deals</Link>
          <hr className="my-2" />
          <p className="px-6 py-2 text-lg font-bold">Shop by Category</p>
          {categories.map((c) => (
            <Link key={c.slug} className={`${link} flex items-center gap-3`} href={`/category/${c.slug}`}>
              <span aria-hidden>{c.icon}</span> {c.name}
              <span className="ml-auto text-gray-400" aria-hidden>›</span>
            </Link>
          ))}
          <hr className="my-2" />
          <p className="px-6 py-2 text-lg font-bold">Help &amp; Settings</p>
          <Link className={link} href="/account">Your Account</Link>
          <Link className={link} href="/customer-service">Customer Service</Link>
          {!data?.user && <Link className={link} href="/signin">Sign in</Link>}
        </nav>
      </div>
    </div>
  );
}
