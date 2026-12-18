import Link from "next/link";
import { getSession } from "@/lib/auth";

const cards = [
  { href: "/account/orders", icon: "📦", t: "Your Orders", d: "Track, return, cancel an order, download invoice or buy again" },
  { href: "/account/profile", icon: "🔐", t: "Login & security", d: "Edit name, mobile number and password" },
  { href: "/account/addresses", icon: "📍", t: "Your Addresses", d: "Edit, remove or set default address" },
  { href: "/account/wishlist", icon: "❤️", t: "Your Wishlist", d: "View and manage the items you saved" },
  { href: "/account/notifications", icon: "🔔", t: "Notification preferences", d: "Choose which emails and messages you receive" },
  { href: "/customer-service", icon: "💬", t: "Customer Service", d: "Get help with orders, returns and payments" },
];

export default async function AccountPage() {
  const s = await getSession();
  return (
    <div>
      <h1 className="mb-1 text-2xl font-medium sm:text-3xl">Your Account</h1>
      <p className="mb-5 text-sm text-gray-600">Hello, {s?.user.name}. Manage your orders, lists and settings.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="flex gap-4 rounded-lg border border-gray-300 bg-white p-4 hover:bg-gray-50">
            <span className="text-4xl" aria-hidden>{c.icon}</span>
            <span><b className="text-lg font-medium">{c.t}</b><span className="block text-sm text-gray-600">{c.d}</span></span>
          </Link>
        ))}
        {s?.user.role === "ADMIN" && (
          <Link href="/admin" className="flex gap-4 rounded-lg border-2 border-accent bg-accent-soft p-4">
            <span className="text-4xl" aria-hidden>🛠️</span>
            <span><b className="text-lg font-medium">Admin Dashboard</b><span className="block text-sm text-gray-600">Manage products, orders, users and more</span></span>
          </Link>
        )}
      </div>
    </div>
  );
}
