import { ListingPage } from "@/components/listing/listing-page";
import type { SearchParams } from "@/lib/slug-params";

export const metadata = { title: "New Arrivals" };

export default async function NewArrivalsPage({ searchParams }: { searchParams: SearchParams }) {
  return <ListingPage title="New Arrivals" intro="The latest products added to Dukan." basePath="/new-arrivals" searchParams={await searchParams} preset={{ sort: "newest" }} />;
}
