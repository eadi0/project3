import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { BackToTop } from "./back-to-top";
import { TAGLINE } from "@/lib/format";

const cols = [
  { title: "Get to Know Us", links: [["About Dukan", "/customer-service#about"], ["Careers", "/customer-service#careers"], ["Press Releases", "/customer-service#press"], ["Dukan Cares", "/customer-service#cares"]] },
  { title: "Connect with Us", links: [["Facebook", "https://facebook.com"], ["Twitter / X", "https://x.com"], ["Instagram", "https://instagram.com"], ["YouTube", "https://youtube.com"]] },
  { title: "Make Money with Us", links: [["Sell on Dukan", "/customer-service#sell"], ["Become an Affiliate", "/customer-service#affiliate"], ["Advertise Your Products", "/customer-service#advertise"]] },
  { title: "Let Us Help You", links: [["Your Account", "/account"], ["Returns Centre", "/account/orders"], ["100% Purchase Protection", "/customer-service#protection"], ["Help", "/customer-service"]] },
];

export function Footer() {
  return (
    <footer className="mt-8 text-sm text-white">
      <BackToTop />
      <div className="bg-navy-light">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-10 md:grid-cols-4">
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="mb-3 font-bold">{c.title}</h3>
              <ul className="space-y-2 text-gray-300">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    {href.startsWith("http") ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline">{label}</a>
                    ) : (
                      <Link href={href} className="hover:underline">{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 bg-navy-light">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-6 md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-1 md:items-start">
            <Logo />
            <p className="text-center text-xs text-accent-light md:text-left">{TAGLINE}</p>
          </div>
          <div className="flex gap-3" aria-label="Social links">
            {[
              ["Facebook", "https://facebook.com", "M14 9h3V5h-3c-2.2 0-4 1.8-4 4v2H8v4h2v8h4v-8h3l1-4h-4V9z"],
              ["X", "https://x.com", "M4 4l7.5 10L4 20h2l6.4-5.2L17 20h3l-7.8-10.4L19 4h-2l-5.8 4.7L8 4H4z"],
              ["Instagram", "https://instagram.com", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"],
              ["YouTube", "https://youtube.com", "M21 8.5a3 3 0 0 0-2-2C17.3 6 12 6 12 6s-5.3 0-7 .5a3 3 0 0 0-2 2A31 31 0 0 0 2.5 12 31 31 0 0 0 3 15.5a3 3 0 0 0 2 2c1.7.5 7 .5 7 .5s5.3 0 7-.5a3 3 0 0 0 2-2 31 31 0 0 0 .5-3.5 31 31 0 0 0-.5-3.5zM10 15V9l5 3-5 3z"],
            ].map(([name, href, d]) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Dukan on ${name}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-accent hover:text-navy">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-navy py-6 text-center text-xs text-gray-400">
        <div className="mb-2 flex flex-wrap justify-center gap-4">
          <Link href="/customer-service#conditions" className="hover:underline">Conditions of Use &amp; Sale</Link>
          <Link href="/customer-service#privacy" className="hover:underline">Privacy Notice</Link>
          <Link href="/customer-service#ads" className="hover:underline">Interest-Based Ads</Link>
        </div>
        © 2026 Dukan. All rights reserved.
      </div>
    </footer>
  );
}
