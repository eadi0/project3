"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";

export function AccountMenu() {
  const { data, status } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const user = data?.user;

  useEffect(() => {
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const first = user?.name?.split(" ")[0];
  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="rounded px-2 py-1 text-left leading-tight hover:ring-1 hover:ring-white"
      >
        <span className="block text-xs text-gray-300">Hello, {status === "loading" ? "…" : first ?? "sign in"}</span>
        <span className="hidden text-sm font-bold sm:block">Account &amp; Lists ▾</span>
        <span className="text-sm font-bold sm:hidden">Account ▾</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 w-64 rounded-md bg-white p-4 text-sm text-gray-900 shadow-xl">
          {!user ? (
            <div className="mb-3 border-b pb-3 text-center">
              <Link href="/signin" className="btn-yellow w-full">Sign in</Link>
              <p className="mt-2 text-xs">
                New customer? <Link href="/signup" className="link">Start here.</Link>
              </p>
            </div>
          ) : (
            <p className="mb-3 border-b pb-3 text-xs text-gray-600">Signed in as <b className="text-gray-900">{user.email}</b></p>
          )}
          <p className="mb-1 font-bold">Your Account</p>
          <ul className="space-y-1.5">
            <li><Link role="menuitem" className="hover:text-deal hover:underline" href="/account">Your Account</Link></li>
            <li><Link role="menuitem" className="hover:text-deal hover:underline" href="/account/orders">Your Orders</Link></li>
            <li><Link role="menuitem" className="hover:text-deal hover:underline" href="/account/wishlist">Your Wishlist</Link></li>
            <li><Link role="menuitem" className="hover:text-deal hover:underline" href="/account/addresses">Your Addresses</Link></li>
            {user?.role === "ADMIN" && (
              <li><Link role="menuitem" className="font-semibold text-link hover:underline" href="/admin">Admin Dashboard</Link></li>
            )}
            {user && (
              <li>
                <button role="menuitem" onClick={() => signOut({ callbackUrl: "/" })} className="hover:text-deal hover:underline">Sign Out</button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
