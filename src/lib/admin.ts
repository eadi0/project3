import { prisma } from "./prisma";
import { slugify } from "./format";

export async function uniqueSlug(title: string, excludeId?: string) {
  const base = slugify(title) || "product";
  let slug = base;
  for (let i = 2; await prisma.product.findFirst({ where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) } }); i++) slug = `${base}-${i}`;
  return slug;
}
