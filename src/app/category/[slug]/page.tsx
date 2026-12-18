import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ListingPage } from "@/components/listing/listing-page";
import type { SearchParams } from "@/lib/slug-params";

type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c) return { title: "Category not found" };
  return { title: `${c.name} — Shop Online`, description: `${c.description} Best prices on ${c.name} at Dukan.`, alternates: { canonical: `/category/${slug}` } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c) notFound();
  return <ListingPage title={c.name} intro={c.description ?? undefined} basePath={`/category/${slug}`} searchParams={await searchParams} preset={{ category: slug }} />;
}
