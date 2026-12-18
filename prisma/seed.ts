import { PrismaClient, OrderStatus, PaymentMethod } from "@prisma/client";
import bcrypt from "bcryptjs";
import { banners, categories, coupons, questionTemplates, reviewTemplates, reviewerNames } from "./seed-data";

const prisma = new PrismaClient();

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const ph = (t: string, e: string, c: string, v: number) =>
  `/api/placeholder?${new URLSearchParams({ t, e, c: c.replace("#", ""), v: String(v) }).toString()}`;

// Deterministic pseudo-random so every seed looks the same.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];

async function main() {
  console.log("🌱 Seeding Dukan…");
  // Clean (order matters for FKs)
  await prisma.$transaction([
    prisma.orderEvent.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.reviewVote.deleteMany(),
    prisma.review.deleteMany(),
    prisma.question.deleteMany(),
    prisma.wishlistItem.deleteMany(),
    prisma.variant.deleteMany(),
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
    prisma.address.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.banner.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@dukan.example").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123";
  const admin = await prisma.user.create({
    data: { name: "Dukan Admin", email: adminEmail, passwordHash: await bcrypt.hash(adminPassword, 10), role: "ADMIN" },
  });
  const customer = await prisma.user.create({
    data: {
      name: "Asha Patel",
      email: "customer@dukan.example",
      phone: "9876543210",
      passwordHash: await bcrypt.hash("Customer@123", 10),
      addresses: {
        create: [
          { fullName: "Asha Patel", mobile: "9876543210", pincode: "400001", line1: "12, Sea View Apartments", line2: "Marine Drive", landmark: "Near Churchgate Station", city: "Mumbai", state: "Maharashtra", isDefault: true },
          { fullName: "Asha Patel", mobile: "9876543210", pincode: "560034", line1: "48, 3rd Cross, Koramangala", city: "Bengaluru", state: "Karnataka" },
        ],
      },
    },
  });
  const reviewerHash = await bcrypt.hash("Reviewer@123", 10);
  const reviewers = await Promise.all(
    reviewerNames.map((name, i) =>
      prisma.user.create({ data: { name, email: `reviewer${i + 1}@dukan.example`, passwordHash: reviewerHash } })
    )
  );

  const now = Date.now();
  const allProducts: { id: string; title: string; price: number; mrp: number; images: string[] }[] = [];

  for (const [ci, cat] of categories.entries()) {
    const category = await prisma.category.create({
      data: { name: cat.name, slug: cat.slug, icon: cat.icon, description: cat.description, sort: ci, image: ph(cat.name, cat.icon, cat.color, 0) },
    });
    for (const [pi, p] of cat.products.entries()) {
      const images = [0, 1, 2].map((v) => ph(p.title.split(" ").slice(0, 4).join(" "), p.emoji, cat.color, v));
      const variants: { color: string | null; size: string | null; stock: number }[] = [];
      const colors = p.colors ?? [null];
      const sizes = p.sizes ?? [null];
      if (p.colors || p.sizes) {
        for (const color of colors) for (const size of sizes) variants.push({ color, size, stock: Math.max(0, Math.round(p.stock / (colors.length * sizes.length))) });
        // Make sure the variant total matches the product stock.
        const sum = variants.reduce((s, v) => s + v.stock, 0);
        if (variants.length) variants[0].stock += p.stock - sum;
        if (variants[0].stock < 0) variants[0].stock = 0;
      }
      const product = await prisma.product.create({
        data: {
          slug: slugify(p.title),
          title: p.title,
          brand: p.brand,
          description:
            p.description ??
            `${p.title} from ${p.brand}. ${p.bullets[0]}. Designed for everyday use and backed by Dukan's easy 7-day returns. ${p.bullets.slice(1).join(". ")}.`,
          bullets: p.bullets,
          specs: { Brand: p.brand, ...p.specs },
          images,
          price: p.price,
          mrp: p.mrp,
          discount: Math.round(((p.mrp - p.price) / p.mrp) * 100),
          stock: p.stock,
          categoryId: category.id,
          isFeatured: !!p.featured,
          salesCount: Math.floor(rand() * 500) + (p.featured ? 300 : 0),
          dealEndsAt: p.deal ? new Date(now + (6 + Math.floor(rand() * 60)) * 3600_000) : null,
          createdAt: new Date(now - Math.floor(rand() * 90) * 86400_000 - pi * 3600_000),
          variants: variants.length ? { create: variants } : undefined,
        },
      });
      allProducts.push({ id: product.id, title: product.title, price: product.price, mrp: product.mrp, images });

      // Reviews
      const n = 2 + Math.floor(rand() * 6);
      const used = new Set<number>();
      let sum = 0;
      for (let r = 0; r < n; r++) {
        let ri = Math.floor(rand() * reviewers.length);
        while (used.has(ri)) ri = (ri + 1) % reviewers.length;
        used.add(ri);
        const t = pick(reviewTemplates);
        sum += t.rating;
        await prisma.review.create({
          data: {
            productId: product.id,
            userId: reviewers[ri].id,
            rating: t.rating,
            title: t.title,
            body: t.body,
            verified: rand() > 0.2,
            helpful: Math.floor(rand() * 40),
            images: rand() > 0.75 ? [ph("Customer photo", p.emoji, "#64748b", 3)] : [],
            createdAt: new Date(now - Math.floor(rand() * 60) * 86400_000),
          },
        });
      }
      await prisma.product.update({ where: { id: product.id }, data: { rating: Math.round((sum / n) * 10) / 10, reviewCount: n } });

      // Q&A
      if (pi % 2 === 0) {
        for (const q of questionTemplates.slice(0, 2 + (pi % 3 === 0 ? 1 : 0))) {
          await prisma.question.create({
            data: { productId: product.id, userId: pick(reviewers).id, text: q.text, answer: q.answer, answeredAt: q.answer ? new Date() : null },
          });
        }
      }
    }
  }

  // Coupons & banners
  await prisma.coupon.createMany({ data: coupons.map((c) => ({ ...c, isActive: true })) });
  await prisma.banner.createMany({ data: banners.map((b, i) => ({ ...b, sort: i, isActive: true })) });

  // Demo orders for the customer (gives the admin dashboard a revenue chart)
  const address = await prisma.address.findFirstOrThrow({ where: { userId: customer.id, isDefault: true } });
  const snapshot = { fullName: address.fullName, mobile: address.mobile, pincode: address.pincode, line1: address.line1, line2: address.line2, landmark: address.landmark, city: address.city, state: address.state };
  const statuses: OrderStatus[] = ["DELIVERED", "DELIVERED", "DELIVERED", "SHIPPED", "PACKED", "ORDERED", "OUT_FOR_DELIVERY", "CANCELLED", "DELIVERED", "DELIVERED", "ORDERED", "DELIVERED"];
  const flow: OrderStatus[] = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
  const methods: PaymentMethod[] = ["UPI", "CARD", "COD", "NETBANKING"];
  for (let i = 0; i < statuses.length; i++) {
    const status = statuses[i];
    const created = new Date(now - (statuses.length - i) * 1.2 * 86400_000);
    const items = [pick(allProducts), pick(allProducts)].filter((v, idx, arr) => arr.findIndex((x) => x.id === v.id) === idx);
    const lines = items.map((p) => ({ productId: p.id, title: p.title, image: p.images[0], price: p.price, mrp: p.mrp, quantity: 1 + Math.floor(rand() * 2) }));
    const itemsTotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const method = methods[i % methods.length];
    const events: { status: OrderStatus; createdAt: Date }[] = [];
    if (status === "CANCELLED") events.push({ status: "ORDERED", createdAt: created }, { status: "CANCELLED", createdAt: new Date(created.getTime() + 3600_000) });
    else for (let s = 0; s <= flow.indexOf(status); s++) events.push({ status: flow[s], createdAt: new Date(created.getTime() + s * 18 * 3600_000) });
    await prisma.order.create({
      data: {
        orderNumber: `DK-SEED-${String(100001 + i)}`,
        userId: customer.id,
        status,
        paymentMethod: method,
        paymentStatus: status === "CANCELLED" ? (method === "COD" ? "PENDING" : "REFUNDED") : method === "COD" && status !== "DELIVERED" ? "PENDING" : "PAID",
        shippingAddress: snapshot,
        itemsTotal,
        deliveryCharge,
        total: itemsTotal + deliveryCharge,
        createdAt: created,
        items: { create: lines },
        events: { create: events },
      },
    });
  }

  await prisma.wishlistItem.createMany({ data: allProducts.slice(0, 3).map((p) => ({ userId: customer.id, productId: p.id })) });

  console.log(`✅ Seeded ${allProducts.length} products in ${categories.length} categories.`);
  console.log(`   Admin:    ${admin.email} / ${process.env.ADMIN_PASSWORD ? "(your ADMIN_PASSWORD)" : adminPassword}`);
  console.log(`   Customer: customer@dukan.example / Customer@123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
