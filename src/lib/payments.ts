import crypto from "crypto";
import Razorpay from "razorpay";

export const razorpayEnabled = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

let client: Razorpay | null = null;
function rzp() {
  if (!client) client = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
  return client;
}

/** Creates a Razorpay order (amount in paise). Card/UPI/bank details are entered on Razorpay's
 *  hosted checkout and never touch our server. */
export async function createGatewayOrder(amountRupees: number, receipt: string) {
  if (!razorpayEnabled) return { id: `demo_${crypto.randomBytes(8).toString("hex")}`, demo: true as const };
  const o = await rzp().orders.create({ amount: amountRupees * 100, currency: "INR", receipt });
  return { id: o.id, demo: false as const };
}

export function verifySignature(orderId: string, paymentId: string, signature: string): boolean {
  if (!razorpayEnabled) return false;
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Second, independent check: asks Razorpay's API whether this payment really belongs to the order,
 *  for the right amount, and has gone through. Captures it if it is only authorised.
 *  Works even where the key secret lives outside the app (e.g. injected by an outbound proxy). */
export async function confirmPaymentWithGateway(gatewayOrderId: string, paymentId: string, amountRupees: number): Promise<boolean> {
  if (!razorpayEnabled || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) return false;
  try {
    const p = await rzp().payments.fetch(paymentId);
    if (p.order_id !== gatewayOrderId || Number(p.amount) !== amountRupees * 100 || p.currency !== "INR") return false;
    if (p.status === "authorized") {
      await rzp().payments.capture(paymentId, amountRupees * 100, "INR");
      return true;
    }
    return p.status === "captured";
  } catch (e) {
    console.error("Payment lookup failed", e);
    return false;
  }
}

export async function refundPayment(paymentId: string | null, amountRupees: number) {
  if (!razorpayEnabled || !paymentId || paymentId.startsWith("demo_")) return { ok: true, demo: true };
  try {
    await rzp().payments.refund(paymentId, { amount: amountRupees * 100 });
    return { ok: true, demo: false };
  } catch (e) {
    console.error("Refund failed", e);
    return { ok: false, demo: false };
  }
}
