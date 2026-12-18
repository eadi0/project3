import { prisma } from "./prisma";

/** Recalculates a product's rating from approved reviews plus any ratings without a written review (demo data). */
export async function recomputeRating(productId: string) {
  const [product, agg] = await Promise.all([
    prisma.product.findUnique({ where: { id: productId }, select: { baseRatingCount: true, baseRatingSum: true } }),
    prisma.review.aggregate({ where: { productId, status: "APPROVED" }, _sum: { rating: true }, _count: { _all: true } }),
  ]);
  const count = (product?.baseRatingCount ?? 0) + agg._count._all;
  const sum = (product?.baseRatingSum ?? 0) + (agg._sum.rating ?? 0);
  await prisma.product.update({
    where: { id: productId },
    data: { rating: count ? Math.round((sum / count) * 10) / 10 : 0, reviewCount: count },
  });
}
