"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { useCart } from "@/lib/cart-context";
import { SearchBar } from "./search-bar";
import { LocationSelector } from "./location-selector";
import { AccountMenu } from "./account-menu";
import { CategoryDrawer } from "./category-drawer";
import { MegaMenu } from "./mega-menu";

export type NavCategory = { name: string; slug: string; icon: string | null; subcategories: string[] };

export function Header({ categories }: { categories: NavCategory[] }) {
  const { count, ready } = useCart();
  const [drawer, setDrawer] = useState(false);

  return (
    <header className="sticky top-0 z-40 md:static">
      <div className="bg-navy text-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2 px-2 py-2 md:flex-nowrap md:gap-3 md:px-4">
          <button className="rounded p-1.5 md:hidden" onClick={() => setDrawer(true)} aria-label="Open all categories menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <Logo />
          <div className="hidden md:block">
            <LocationSelector />
          </div>
          <div className="order-last w-full md:order-none md:flex-1">
            <Suspense fallback={<div className="h-10 w-full rounded-md bg-white" />}>
              <SearchBar categories={categories} />
            </Suspense>
          </div>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <AccountMenu />
            <Link href="/account/orders" className="hidden rounded px-2 py-1 leading-tight hover:ring-1 hover:ring-white lg:block">
              <span className="block text-xs text-gray-300">Returns</span>
              <span className="text-sm font-bold">&amp; Orders</span>
            </Link>
            <Link href="/cart" className="relative flex items-end rounded px-2 py-1 hover:ring-1 hover:ring-white" aria-label={`Cart, ${count} items`}>
              <span className="relative">
                <svg width="38" height="32" viewBox="0 0 38 32" fill="none" aria-hidden>
                  <path d="M2 3h5l4.5 18h19L35 8H10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="14" cy="27" r="2.4" fill="currentColor" />
                  <circle cx="28" cy="27" r="2.4" fill="currentColor" />
                </svg>
                <span className="absolute -top-1 left-[17px] min-w-[20px] text-center text-base font-bold text-accent">{ready ? count : 0}</span>
              </span>
              <span className="hidden text-sm font-bold md:inline">Cart</span>
            </Link>
          </div>
        </div>
      </div>
      <nav aria-label="Secondary" className="relative bg-navy-light text-sm text-white">
        <div className="mx-auto flex max-w-[1500px] items-center gap-1 px-2 py-1 md:px-4">
          <button onClick={() => setDrawer(true)} className="flex shrink-0 items-center gap-1 rounded px-2 py-1 font-bold hover:ring-1 hover:ring-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            All
          </button>
          <MegaMenu categories={categories} />
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {[
            ["Today's Deals", "/deals"],
            ["Best Sellers", "/best-sellers"],
            ["New Arrivals", "/new-arrivals"],
            ["Customer Service", "/customer-service"],
            ...categories.slice(0, 8).map((c) => [c.name, `/category/${c.slug}`]),
          ].map(([label, href]) => (
            <Link key={href} href={href} className="shrink-0 whitespace-nowrap rounded px-2 py-1 hover:ring-1 hover:ring-white">
              {label}
            </Link>
          ))}
          </div>
        </div>
        <div className="border-t border-white/10 px-2 py-1.5 md:hidden">
          <LocationSelector compact />
        </div>
      </nav>
      <CategoryDrawer open={drawer} onClose={() => setDrawer(false)} categories={categories} />
    </header>
  );
}
