/** Shared pricing rules used by both the client (display) and the server (source of truth). */
export const FREE_DELIVERY_THRESHOLD = 499;
export const DELIVERY_CHARGE = 40;
export const COD_FEE = 0;

export function deliveryChargeFor(itemsTotal: number): number {
  if (itemsTotal <= 0) return 0;
  return itemsTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
}

export type CouponLike = {
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: Date | string | null;
};

/** Returns the discount in rupees, or an English error message. */
export function evaluateCoupon(c: CouponLike | null, itemsTotal: number): { discount: number } | { error: string } {
  if (!c || !c.isActive) return { error: "This coupon code is not valid." };
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return { error: "This coupon has expired." };
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return { error: "This coupon has reached its usage limit." };
  if (itemsTotal < c.minOrder) return { error: `Add items worth ₹${(c.minOrder - itemsTotal).toLocaleString("en-IN")} more to use this coupon.` };
  let discount = c.type === "PERCENT" ? Math.floor((itemsTotal * c.value) / 100) : c.value;
  if (c.maxDiscount != null) discount = Math.min(discount, c.maxDiscount);
  discount = Math.min(discount, itemsTotal);
  return { discount };
}
