import Link from "next/link";
import { TAGLINE } from "@/lib/format";

export const metadata = { title: "Customer Service", description: "Help with orders, returns, payments, delivery and your Dukan account." };

const topics = [
  { icon: "📦", t: "Your Orders", d: "Track packages, edit or cancel orders", href: "/account/orders" },
  { icon: "↩️", t: "Returns & Refunds", d: "Return or exchange items within 7 days", href: "/account/orders?tab=returns" },
  { icon: "📍", t: "Manage Addresses", d: "Update your delivery addresses", href: "/account/addresses" },
  { icon: "🔐", t: "Account Settings", d: "Change email, password and mobile", href: "/account/profile" },
  { icon: "💳", t: "Payment Settings", d: "UPI, cards, net banking and COD", href: "#payments" },
  { icon: "🔔", t: "Notifications", d: "Choose the emails you receive", href: "/account/notifications" },
];

const faqs = [
  ["How do I track my order?", "Go to Your Orders and select 'Track package'. You'll see each step: Ordered → Packed → Shipped → Out for Delivery → Delivered."],
  ["What is the return policy?", "Most items can be returned within 7 days of delivery. Open the order in Your Orders and choose 'Return or replace items'. Refunds go to your original payment method after pickup."],
  ["How long do refunds take?", "UPI and card refunds usually reach you in 3–5 business days after the return is picked up. Cash on Delivery refunds are sent to your bank account."],
  ["Which payment methods are accepted?", "UPI, credit and debit cards, net banking (all processed securely by our payment partner) and Cash on Delivery. Dukan never stores your card details."],
  ["Is delivery free?", "Yes — delivery is FREE on orders of ₹499 or more. A ₹40 delivery fee applies to smaller orders."],
  ["Can I cancel my order?", "You can cancel any order that hasn't shipped yet from Your Orders. Paid orders are refunded automatically."],
];

export default function CustomerServicePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-6">
      <div className="rounded-lg bg-navy p-6 text-white">
        <h1 className="text-2xl font-bold sm:text-3xl">Hello! How can we help you today?</h1>
        <p className="mt-1 text-sm text-gray-300">{TAGLINE}</p>
      </div>
      <section aria-labelledby="topics-h">
        <h2 id="topics-h" className="mb-3 text-xl font-bold">Some things you can do here</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <Link key={t.t} href={t.href} className="flex gap-3 rounded-lg border bg-white p-4 hover:bg-gray-50">
              <span className="text-3xl" aria-hidden>{t.icon}</span>
              <span><b>{t.t}</b><span className="block text-sm text-gray-600">{t.d}</span></span>
            </Link>
          ))}
        </div>
      </section>
      <section id="payments" aria-labelledby="faq-h" className="rounded-lg bg-white p-5 shadow-sm">
        <h2 id="faq-h" className="mb-3 text-xl font-bold">Frequently asked questions</h2>
        <div className="divide-y">
          {faqs.map(([q, a]) => (
            <details key={q} className="group py-3">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">
                <span className="mr-2 inline-block transition group-open:rotate-90" aria-hidden>›</span>{q}
              </summary>
              <p className="mt-2 pl-5 text-sm text-gray-700">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["about", "About Dukan", "Dukan is an all-in-one Indian marketplace for electronics, fashion, home, grocery and more."],
          ["sell", "Sell on Dukan", "Reach crores of customers. Email sellers@dukan.example to get started."],
          ["protection", "100% Purchase Protection", "Secure payments, genuine products and easy 7-day returns on every order."],
        ].map(([id, t, d]) => (
          <div key={id} id={id} className="rounded-lg bg-white p-4 shadow-sm"><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-gray-700">{d}</p></div>
        ))}
      </section>
      <section className="rounded-lg bg-white p-5 text-sm shadow-sm">
        <h2 className="mb-2 text-lg font-bold">Contact us</h2>
        <p>📧 support@dukan.example · 📞 1800-000-0000 (toll-free, 8 AM – 10 PM, all days)</p>
      </section>
    </div>
  );
}
