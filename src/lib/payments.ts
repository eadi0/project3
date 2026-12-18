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
