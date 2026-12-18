"use server";
import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { addEvent, releaseStock, STATUS_LABEL, TIMELINE } from "@/lib/orders";
import { refundPayment } from "@/lib/payments";
import { sendOrderStatusEmail } from "@/lib/email";
import { recomputeRating } from "@/lib/reviews";
import { bannerSchema, couponSchema, firstError } from "@/lib/validators";

export type AdminState = { ok?: boolean; error?: string; message?: string };

async function guard() {
  const admin = await requireAdmin();
  if (!admin) throw new Error("Not authorised.");
  return admin;
}

// ---------- Orders ----------
export async function updateOrderStatus(_: AdminState, form: FormData): Promise<AdminState> {
  await guard();
  const id = String(form.get("id"));
  const status = String(form.get("status")) as OrderStatus;
  const note = String(form.get("note") || "").slice(0, 200) || undefined;
  if (![...TIMELINE, "CANCELLED"].includes(status)) return { error: "Invalid status." };
  const order = await prisma.order.findUnique({ where: { id }, include: { user: true } });
  if (!order) return { error: "Order not found." };
  if (order.status === status) return { error: "The order already has this status." };
  if (["CANCELLED", "RETURNED"].includes(order.status)) return { error: "This order is closed and can't be changed." };
  if (order.status === "PENDING_PAYMENT" && status !== "CANCELLED") return { error: "This order hasn't been paid yet." };

  if (status === "CANCELLED") {
    const paid = order.paymentStatus === "PAID";
    if (paid) {
      const r = await refundPayment(order.razorpayPaymentId, order.total);
      if (!r.ok) return { error: "Refund failed at the payment gateway. Please try again." };
    }
    await prisma.$transaction(async (tx) => {
      await releaseStock(tx, id);
      await tx.order.update({ where: { id }, data: { status, ...(paid ? { paymentStatus: "REFUNDED", refundAmount: order.total } : {}) } });
      await addEvent(tx, id, status, note ?? (paid ? "Cancelled by Dukan. Full refund issued." : "Cancelled by Dukan."));
    });
  } else {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id },
        // Cash on Delivery is collected when the order is delivered.
        data: { status, ...(status === "DELIVERED" && order.paymentMethod === "COD" ? { paymentStatus: "PAID" } : {}) },
      });
      await addEvent(tx, id, status, note);
    });
  }
  if (order.user.notifyOrderEmail) sendOrderStatusEmail(order.user.email, order.orderNumber, order.id, STATUS_LABEL[status]).catch(() => {});
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  return { ok: true, message: `Order marked as ${STATUS_LABEL[status]}.` };
}

export async function processRefund(_: AdminState, form: FormData): Promise<AdminState> {
  await guard();
  const id = String(form.get("id"));
  const decision = String(form.get("decision"));
  const order = await prisma.order.findUnique({ where: { id }, include: { user: true } });
  if (!order || order.status !== "RETURN_REQUESTED") return { error: "This order has no pending return request." };
  if (decision === "reject") {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id }, data: { status: "DELIVERED" } });
      await addEvent(tx, id, "DELIVERED", "Return request declined by Dukan.");
    });
    revalidatePath(`/admin/orders/${id}`);
    return { ok: true, message: "Return request declined." };
  }
  const amount = Math.min(order.total, Math.max(1, Number(form.get("amount")) || order.total));
  if (order.paymentStatus === "PAID" && order.paymentMethod !== "COD") {
    const r = await refundPayment(order.razorpayPaymentId, amount);
    if (!r.ok) return { error: "Refund failed at the payment gateway. Please try again." };
  }
  await prisma.$transaction(async (tx) => {
    await releaseStock(tx, id);
    await tx.order.update({ where: { id }, data: { status: "RETURNED", paymentStatus: "REFUNDED", refundAmount: amount } });
    await addEvent(tx, id, "RETURNED", `Refund of ₹${amount.toLocaleString("en-IN")} processed.`);
  });
  if (order.user.notifyOrderEmail) sendOrderStatusEmail(order.user.email, order.orderNumber, order.id, STATUS_LABEL.RETURNED).catch(() => {});
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true, message: `Refund of ₹${amount.toLocaleString("en-IN")} processed.` };
}

// ---------- Users ----------
export async function setUserRole(form: FormData) {
  const admin = await guard();
  const id = String(form.get("id"));
  const role = form.get("role") === "ADMIN" ? "ADMIN" : "USER";
  if (id === admin.id) return; // can't demote yourself
  await prisma.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
}

// ---------- Reviews & questions ----------
export async function moderateReview(form: FormData) {
  await guard();
  const id = String(form.get("id"));
  const action = String(form.get("action"));
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) return;
  if (action === "delete") await prisma.review.delete({ where: { id } });
  else await prisma.review.update({ where: { id }, data: { status: action === "approve" ? "APPROVED" : "REJECTED" } });
  await recomputeRating(review.productId);
  revalidatePath("/admin/reviews");
}

export async function answerQuestion(form: FormData) {
  await guard();
  const id = String(form.get("id"));
  const answer = String(form.get("answer") || "").trim().slice(0, 1000);
  if (form.get("action") === "delete") await prisma.question.delete({ where: { id } });
  else if (answer) await prisma.question.update({ where: { id }, data: { answer, answeredAt: new Date() } });
  revalidatePath("/admin/reviews");
}

// ---------- Coupons ----------
const num = (v: FormDataEntryValue | null) => (v === null || v === "" ? null : Number(v));

export async function saveCoupon(_: AdminState, form: FormData): Promise<AdminState> {
  await guard();
  const parsed = couponSchema.safeParse({
    code: form.get("code"),
    description: form.get("description") || "",
    type: form.get("type"),
    value: Number(form.get("value")),
    minOrder: Number(form.get("minOrder") || 0),
    maxDiscount: num(form.get("maxDiscount")),
    usageLimit: num(form.get("usageLimit")),
    isActive: form.get("isActive") === "on",
    expiresAt: form.get("expiresAt") ? new Date(String(form.get("expiresAt"))).toISOString() : null,
  });
  if (!parsed.success) return { error: firstError(parsed.error) };
  const d = { ...parsed.data, expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null };
  const id = form.get("id") ? String(form.get("id")) : null;
  try {
    if (id) await prisma.coupon.update({ where: { id }, data: d });
    else await prisma.coupon.create({ data: d });
  } catch {
    return { error: "A coupon with this code already exists." };
  }
  revalidatePath("/admin/coupons");
  return { ok: true, message: id ? "Coupon updated." : "Coupon created." };
}

export async function toggleCoupon(form: FormData) {
  await guard();
  const id = String(form.get("id"));
  const c = await prisma.coupon.findUnique({ where: { id } });
  if (c) await prisma.coupon.update({ where: { id }, data: { isActive: !c.isActive } });
  revalidatePath("/admin/coupons");
}

export async function deleteCoupon(form: FormData) {
  await guard();
  await prisma.coupon.delete({ where: { id: String(form.get("id")) } }).catch(() => null);
  revalidatePath("/admin/coupons");
}

// ---------- Banners ----------
export async function saveBanner(_: AdminState, form: FormData): Promise<AdminState> {
  await guard();
  const parsed = bannerSchema.safeParse({
    title: form.get("title"),
    subtitle: form.get("subtitle") || "",
    image: form.get("image") || "",
    ctaText: form.get("ctaText"),
    link: form.get("link"),
    bgFrom: form.get("bgFrom"),
    bgTo: form.get("bgTo"),
    isActive: form.get("isActive") === "on",
    sort: Number(form.get("sort") || 0),
  });
  if (!parsed.success) return { error: firstError(parsed.error) };
  const id = form.get("id") ? String(form.get("id")) : null;
  if (id) await prisma.banner.update({ where: { id }, data: parsed.data });
  else await prisma.banner.create({ data: parsed.data });
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: true, message: id ? "Banner updated." : "Banner created." };
}

export async function toggleBanner(form: FormData) {
  await guard();
  const id = String(form.get("id"));
  const b = await prisma.banner.findUnique({ where: { id } });
  if (b) await prisma.banner.update({ where: { id }, data: { isActive: !b.isActive } });
  revalidatePath("/admin/banners");
  revalidatePath("/");
}

export async function deleteBanner(form: FormData) {
  await guard();
  await prisma.banner.delete({ where: { id: String(form.get("id")) } }).catch(() => null);
  revalidatePath("/admin/banners");
  revalidatePath("/");
}
