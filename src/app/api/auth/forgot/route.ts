import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { emailSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { sendPasswordReset } from "@/lib/email";

export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({}));
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!rateLimit("forgot:" + parsed.data, 3, 15 * 60_000)) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  const user = await prisma.user.findUnique({ where: { email: parsed.data } });
  if (user) {
    const token = randomBytes(32).toString("hex");
    // Store only a hash of the token.
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: createHash("sha256").update(token).digest("hex"), resetTokenExpiry: new Date(Date.now() + 3600_000) },
    });
    await sendPasswordReset(user.email, token);
  }
  // Same response either way so accounts can't be enumerated.
  return NextResponse.json({ ok: true });
}
