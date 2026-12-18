import { ListingPage } from "@/components/listing/listing-page";
import type { SearchParams } from "@/lib/slug-params";

export const metadata = { title: "Today's Deals" };

export default async function DealsPage({ searchParams }: { searchParams: SearchParams }) {
  return <ListingPage title="Today's Deals" intro="Limited-time offers — grab them before the timer runs out." basePath="/deals" searchParams={await searchParams} preset={{ deals: true, sort: "discount" }} />;
}
