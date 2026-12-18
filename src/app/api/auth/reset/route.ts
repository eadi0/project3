import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { passwordSchema, firstError } from "@/lib/validators";

export async function POST(req: NextRequest) {
  const { token, password } = await req.json().catch(() => ({}));
  if (typeof token !== "string" || token.length < 20) return NextResponse.json({ error: "This reset link is invalid." }, { status: 400 });
  const p = passwordSchema.safeParse(password);
  if (!p.success) return NextResponse.json({ error: firstError(p.error) }, { status: 400 });
  const hash = createHash("sha256").update(token).digest("hex");
  const user = await prisma.user.findUnique({ where: { resetToken: hash } });
  if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date())
    return NextResponse.json({ error: "This reset link has expired. Please request a new one." }, { status: 400 });
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(p.data, 12), resetToken: null, resetTokenExpiry: null } });
  return NextResponse.json({ ok: true });
}
