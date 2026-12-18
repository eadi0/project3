// Runs before `next build` (e.g. on Vercel). If a database is configured, it creates/updates the
// tables and, only when the store is empty, loads the sample catalogue. It never deletes data.
import { execSync } from "node:child_process";

// Read settings before Prisma loads, because Prisma also reads a local .env file into process.env.
const url = process.env.DATABASE_URL;
const onVercel = Boolean(process.env.VERCEL);
const hasAdminPassword = Boolean(process.env.ADMIN_PASSWORD);
// Set RESEED_DEMO_DATA=true for one deploy to replace ALL data with a fresh demo catalogue.
const reseed = process.env.RESEED_DEMO_DATA === "true";
if (!url) {
  console.log("ℹ️  DATABASE_URL is not set — skipping database setup. The site will build, but the store needs a database to work.");
  process.exit(0);
}
// Schema changes need a direct (non-pooled) connection when one is provided, e.g. by Neon on Vercel.
const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || url;
const run = (cmd, env = {}) => execSync(cmd, { stdio: "inherit", env: { ...process.env, ...env } });

try {
  console.log("🗄️  Syncing database tables…");
  run("npx prisma db push --skip-generate", { DATABASE_URL: direct });
} catch {
  console.error("❌ Could not update the database tables. Check DATABASE_URL. If a schema change would delete data, run `npx prisma db push` yourself.");
  process.exit(1);
}

const { PrismaClient } = await import("@prisma/client");
const prisma = new PrismaClient({ datasources: { db: { url: direct } } });
const products = await prisma.product.count();
await prisma.$disconnect();
if (products > 0 && !reseed) {
  console.log(`✅ Database ready (${products} products). Existing data was left untouched.`);
  process.exit(0);
}
if (onVercel && !hasAdminPassword) {
  console.warn("⚠️  The store is empty but ADMIN_PASSWORD is not set, so sample data was NOT loaded (a public site must not use the default admin password). Add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel and redeploy.");
  process.exit(0);
}
console.log(reseed ? "🌱 RESEED_DEMO_DATA is set — replacing all data with the demo catalogue…" : "🌱 Empty store — loading sample data…");
run("npx tsx prisma/seed.ts", { DATABASE_URL: direct });
