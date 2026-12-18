import { ListingPage } from "@/components/listing/listing-page";
import type { SearchParams } from "@/lib/slug-params";

export const metadata = { title: "Best Sellers" };

export default async function BestSellersPage({ searchParams }: { searchParams: SearchParams }) {
  return <ListingPage title="Best Sellers" intro="Our most popular products based on sales. Updated frequently." basePath="/best-sellers" searchParams={await searchParams} preset={{ sort: "bestsellers" }} />;
}
