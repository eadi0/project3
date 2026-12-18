import nodemailer from "nodemailer";
import { formatINR, siteUrl, STORE_NAME, TAGLINE } from "./format";

const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

const resendConfigured = Boolean(process.env.RESEND_API_KEY);

export async function sendEmail(to: string, subject: string, html: string) {
  const from = process.env.EMAIL_FROM || `${STORE_NAME} <no-reply@dukan.example>`;
  if (resendConfigured) {
    // Resend's HTTPS API — an alternative to SMTP that works on hosts where SMTP ports are blocked.
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], subject, html }),
      });
      if (!r.ok) console.error("Resend email failed:", r.status, await r.text());
    } catch (e) {
      console.error("Resend email failed:", e);
    }
    return;
  }
  if (!transporter) {
    console.log(`\n📧 [email not sent — SMTP not configured]\nTo: ${to}\nSubject: ${subject}\n${html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 600)}\n`);
    return;
  }
  try {
    await transporter.sendMail({ from, to, subject, html });
  } catch (e) {
    console.error("Email send failed:", e);
  }
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:8px;overflow:hidden">
    <tr><td style="background:#131921;padding:18px 24px;color:#fff;font-size:24px;font-weight:bold">🛍️ ${STORE_NAME}</td></tr>
    <tr><td style="padding:24px"><h1 style="font-size:20px;margin:0 0 16px">${title}</h1>${body}</td></tr>
    <tr><td style="background:#f9fafb;padding:16px 24px;font-size:12px;color:#6b7280">${TAGLINE}<br/>© 2026 ${STORE_NAME}. All rights reserved.</td></tr>
  </table></td></tr></table></body></html>`;
}

type MailOrder = {
  id: string;
  orderNumber: string;
  total: number;
  itemsTotal: number;
  deliveryCharge: number;
  discount: number;
  paymentMethod: string;
  items: { title: string; quantity: number; price: number }[];
  shippingAddress: unknown;
};

export async function sendOrderConfirmation(to: string, name: string, order: MailOrder) {
  const a = order.shippingAddress as Record<string, string>;
  const rows = order.items
    .map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(i.title)} × ${i.quantity}</td><td align="right" style="border-bottom:1px solid #eee">${formatINR(i.price * i.quantity)}</td></tr>`)
    .join("");
  const html = layout(
    `Thank you for your order, ${escapeHtml(name)}!`,
    `<p>Your order <b>#${order.orderNumber}</b> has been placed successfully. We'll let you know when it ships.</p>
     <table width="100%" style="font-size:14px">${rows}
      <tr><td style="padding-top:8px">Items total</td><td align="right">${formatINR(order.itemsTotal)}</td></tr>
      <tr><td>Delivery</td><td align="right">${order.deliveryCharge ? formatINR(order.deliveryCharge) : "FREE"}</td></tr>
      ${order.discount ? `<tr><td>Discount</td><td align="right">−${formatINR(order.discount)}</td></tr>` : ""}
      <tr><td style="font-weight:bold;padding-top:8px">Order total</td><td align="right" style="font-weight:bold">${formatINR(order.total)}</td></tr>
     </table>
     <p style="font-size:14px"><b>Payment:</b> ${order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod}</p>
     <p style="font-size:14px"><b>Delivering to:</b><br/>${escapeHtml(a.fullName)}<br/>${escapeHtml(a.line1)}${a.line2 ? ", " + escapeHtml(a.line2) : ""}<br/>${escapeHtml(a.city)}, ${escapeHtml(a.state)} ${escapeHtml(a.pincode)}</p>
     <p><a href="${siteUrl("/account/orders/" + order.id)}" style="background:#FF9900;color:#111;padding:10px 18px;border-radius:20px;text-decoration:none;font-weight:bold">View your order</a></p>`
  );
  await sendEmail(to, `${STORE_NAME}: Your order #${order.orderNumber} is confirmed`, html);
}

export async function sendOrderStatusEmail(to: string, orderNumber: string, orderId: string, statusLabel: string) {
  const html = layout(
    `Your order is now: ${statusLabel}`,
    `<p>Order <b>#${orderNumber}</b> has a new status: <b>${statusLabel}</b>.</p>
     <p><a href="${siteUrl("/account/orders/" + orderId)}">Track your order</a></p>`
  );
  await sendEmail(to, `${STORE_NAME}: Order #${orderNumber} — ${statusLabel}`, html);
}

export async function sendPasswordReset(to: string, token: string) {
  const link = siteUrl(`/reset-password?token=${token}`);
  const html = layout(
    "Reset your password",
    `<p>We received a request to reset your ${STORE_NAME} password. This link is valid for 1 hour.</p>
     <p><a href="${link}" style="background:#FF9900;color:#111;padding:10px 18px;border-radius:20px;text-decoration:none;font-weight:bold">Reset password</a></p>
     <p style="font-size:12px;color:#6b7280">If you didn't request this, you can safely ignore this email.</p>`
  );
  await sendEmail(to, `${STORE_NAME}: Reset your password`, html);
}

export async function sendWelcome(to: string, name: string) {
  const html = layout(
    `Welcome to ${STORE_NAME}, ${escapeHtml(name)}!`,
    `<p>Your account is ready. ${TAGLINE}</p><p><a href="${siteUrl("/")}">Start shopping</a></p>`
  );
  await sendEmail(to, `Welcome to ${STORE_NAME}`, html);
}

export function escapeHtml(s: string | undefined | null) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
