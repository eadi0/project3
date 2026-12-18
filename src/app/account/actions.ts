"use server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { passwordSchema, firstError } from "@/lib/validators";

export type ActionState = { ok?: boolean; error?: string; message?: string };

const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone: z.string().trim().regex(/^([6-9]\d{9})?$/, "Please enter a valid 10-digit mobile number.").optional(),
});

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  if (!user) return { error: "Please sign in." };
  const p = profileSchema.safeParse({ name: form.get("name"), phone: form.get("phone") || "" });
  if (!p.success) return { error: firstError(p.error) };
  await prisma.user.update({ where: { id: user.id }, data: { name: p.data.name, phone: p.data.phone || null } });
  revalidatePath("/account");
  return { ok: true, message: "Your profile has been updated." };
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  if (!user) return { error: "Please sign in." };
  const current = String(form.get("current") || "");
  const next = passwordSchema.safeParse(form.get("next"));
  if (!next.success) return { error: firstError(next.error) };
  if (next.data !== form.get("confirm")) return { error: "New passwords do not match." };
  const db = await prisma.user.findUnique({ where: { id: user.id } });
  if (db?.passwordHash && !(await bcrypt.compare(current, db.passwordHash))) return { error: "Your current password is incorrect." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next.data, 12) } });
  return { ok: true, message: db?.passwordHash ? "Your password has been changed." : "Password created. You can now also sign in with email and password." };
}

export async function updateNotifications(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  if (!user) return { error: "Please sign in." };
  await prisma.user.update({
    where: { id: user.id },
    data: { notifyOrderEmail: form.get("orderEmail") === "on", notifyOffers: form.get("offers") === "on", notifySms: form.get("sms") === "on" },
  });
  return { ok: true, message: "Your notification preferences have been saved." };
}
