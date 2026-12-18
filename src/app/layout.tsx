import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { getCategories } from "@/lib/catalog";
import { siteUrl, STORE_NAME, TAGLINE } from "@/lib/format";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${STORE_NAME} — Online Shopping for Electronics, Fashion, Home & More`, template: `%s | ${STORE_NAME}` },
  description: `${STORE_NAME}: ${TAGLINE} A demo marketplace with mobiles, electronics, fashion, home & kitchen, furniture, appliances, beauty, books, toys, grocery, pet supplies and more.`,
  applicationName: STORE_NAME,
  openGraph: { type: "website", siteName: STORE_NAME, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#131921", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories().catch(() => []);
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <a href="#main" className="sr-only z-[200] rounded bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
          Skip to main content
        </a>
        <div role="note" className="bg-amber-300 px-3 py-1 text-center text-xs font-medium text-gray-900">
          Demo Store — all products, prices, and reviews are sample data for display only.
        </div>
        <Providers>
          <Header categories={categories.map((c) => ({ name: c.name, slug: c.slug, icon: c.icon, subcategories: c.subcategories }))} />
          <main id="main" className="flex-1 pb-16 md:pb-0">
            {children}
          </main>
          <Footer />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
