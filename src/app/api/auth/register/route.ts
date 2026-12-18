import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signUpSchema, firstError } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { sendWelcome } from "@/lib/email";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!rateLimit("register:" + ip, 5, 60 * 60_000)) return NextResponse.json({ error: "Too many sign-up attempts. Please try again later." }, { status: 429 });
  const parsed = signUpSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { name, email, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
  await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } });
  sendWelcome(email, name).catch(() => {});
  return NextResponse.json({ ok: true });
}
