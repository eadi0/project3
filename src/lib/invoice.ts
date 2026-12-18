import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatDate, STORE_NAME, TAGLINE } from "./format";

type InvoiceOrder = {
  orderNumber: string;
  createdAt: Date;
  paymentMethod: string;
  paymentStatus: string;
  itemsTotal: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  shippingAddress: unknown;
  items: { title: string; variantLabel: string | null; quantity: number; price: number }[];
  user: { name: string; email: string };
};

// Standard PDF fonts can't render "₹", so invoices use "Rs." for amounts.
const rs = (n: number) => "Rs. " + Math.round(n).toLocaleString("en-IN");
const clean = (s: string) => s.replace(/[^\x20-\x7E]/g, "");

export async function buildInvoicePdf(o: InvoiceOrder): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${STORE_NAME} Invoice ${o.orderNumber}`);
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.075, 0.098, 0.129);
  const orange = rgb(1, 0.6, 0);
  let y = 842;

  page.drawRectangle({ x: 0, y: 772, width: 595, height: 70, color: navy });
  page.drawText(STORE_NAME, { x: 40, y: 800, size: 28, font: bold, color: rgb(1, 1, 1) });
  page.drawText(clean(TAGLINE), { x: 40, y: 784, size: 9, font, color: orange });
  page.drawText("TAX INVOICE", { x: 440, y: 800, size: 16, font: bold, color: rgb(1, 1, 1) });
  y = 740;

  const text = (s: string, x: number, size = 10, f = font) => page.drawText(clean(s), { x, y, size, font: f, color: navy });
  text(`Invoice / Order No: ${o.orderNumber}`, 40, 11, bold);
  text(`Date: ${formatDate(o.createdAt)}`, 400);
  y -= 16;
  text(`Payment: ${o.paymentMethod === "COD" ? "Cash on Delivery" : o.paymentMethod} (${o.paymentStatus})`, 40);
  y -= 30;

  const a = o.shippingAddress as Record<string, string>;
  text("Bill / Ship to:", 40, 11, bold);
  y -= 15;
  for (const line of [a.fullName, a.line1, a.line2, a.landmark, `${a.city}, ${a.state} - ${a.pincode}`, `Phone: ${a.mobile}`, o.user.email].filter(Boolean)) {
    text(line, 40);
    y -= 14;
  }
  y -= 16;

  page.drawRectangle({ x: 40, y: y - 6, width: 515, height: 22, color: rgb(0.95, 0.95, 0.95) });
  text("Item", 48, 10, bold);
  text("Qty", 360, 10, bold);
  text("Price", 410, 10, bold);
  text("Amount", 490, 10, bold);
  y -= 26;
  for (const it of o.items) {
    const title = clean(it.title + (it.variantLabel ? ` (${it.variantLabel})` : ""));
    text(title.length > 58 ? title.slice(0, 55) + "..." : title, 48);
    text(String(it.quantity), 365);
    text(rs(it.price), 410);
    text(rs(it.price * it.quantity), 490);
    y -= 18;
    if (y < 140) break;
  }
  y -= 10;
  page.drawLine({ start: { x: 40, y: y + 8 }, end: { x: 555, y: y + 8 }, thickness: 0.5, color: rgb(0.8, 0.8, 0.8) });
  const row = (label: string, value: string, b = false) => {
    text(label, 380, 10, b ? bold : font);
    text(value, 490, 10, b ? bold : font);
    y -= 16;
  };
  row("Items total", rs(o.itemsTotal));
  row("Delivery", o.deliveryCharge ? rs(o.deliveryCharge) : "FREE");
  if (o.discount) row("Discount", "- " + rs(o.discount));
  row("Grand total", rs(o.total), true);
  y -= 6;
  text("Prices are inclusive of all taxes.", 40, 9);

  y = 60;
  text(`Thank you for shopping with ${STORE_NAME}!`, 40, 10, bold);
  y = 44;
  text(`(c) 2026 ${STORE_NAME}. All rights reserved. This is a computer-generated invoice.`, 40, 8);

  return pdf.save();
}
