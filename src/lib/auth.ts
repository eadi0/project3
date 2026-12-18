import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { emailSchema } from "./validators";
import { rateLimit } from "./rate-limit";

export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/signin", error: "/signin" },
  providers: [
    CredentialsProvider({
      name: "Email",
      credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
      async authorize(credentials) {
        const parsed = emailSchema.safeParse(credentials?.email);
        const password = credentials?.password ?? "";
        if (!parsed.success || !password) return null;
        if (!rateLimit("login:" + parsed.data, 10, 15 * 60_000)) throw new Error("Too many attempts. Please try again in a few minutes.");
        const user = await prisma.user.findUnique({ where: { email: parsed.data } });
        if (!user?.passwordHash) return null;
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return null;
        return { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role };
      },
    }),
    ...(googleEnabled
      ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! })]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) return false;
        const email = user.email.toLowerCase();
        await prisma.user.upsert({
          where: { email },
          update: { image: user.image ?? undefined },
          create: { email, name: user.name ?? email.split("@")[0], image: user.image },
        });
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      // On sign-in (or explicit update), load our own user id + role from the DB.
      if (user || trigger === "update" || !token.uid) {
        const email = (user?.email ?? token.email)?.toLowerCase();
        if (email) {
          const db = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true, name: true } });
          if (db) {
            token.uid = db.id;
            token.role = db.role;
            token.name = db.name;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string;
        session.user.role = (token.role as "USER" | "ADMIN") ?? "USER";
        session.user.name = token.name ?? session.user.name;
      }
      return session;
    },
  },
};

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireUser() {
  const s = await getSession();
  if (!s?.user?.id) return null;
  return s.user;
}

export async function requireAdmin() {
  const s = await getSession();
  if (!s?.user?.id || s.user.role !== "ADMIN") return null;
  // Re-check against the DB so a demoted admin loses access immediately.
  const db = await prisma.user.findUnique({ where: { id: s.user.id }, select: { role: true } });
  return db?.role === "ADMIN" ? s.user : null;
}
