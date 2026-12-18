import type { Metadata } from "next";
import { ListingPage } from "@/components/listing/listing-page";
import type { SearchParams } from "@/lib/slug-params";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const q = (await searchParams).q;
  return { title: q ? `Results for "${q}"` : "All Products", robots: { index: !q } };
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  return <ListingPage title={sp.q ? "Search results" : "All products"} basePath="/search" searchParams={sp} />;
}
