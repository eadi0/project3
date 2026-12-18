import { PrismaClient, OrderStatus, PaymentMethod } from "@prisma/client";
import bcrypt from "bcryptjs";
import { banners, coupons, questionTemplates } from "./seed-data";
import { demoCategories, demoReviewers, demoReviewTemplates, type DemoCategory, type Row } from "./demo-catalog";
import { deriveAttributes } from "../src/lib/attributes";

const prisma = new PrismaClient();

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const ph = (t: string, e: string, c: string, v: number) =>
  `/api/placeholder?${new URLSearchParams({ t, e, c: c.replace("#", ""), v: String(v) }).toString()}`;

// Deterministic pseudo-random so every seed looks the same.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
const DAY = 86400_000;

type Built = { id: string; title: string; price: number; mrp: number; images: string[]; variant: { id: string; label: string } | null };

function shortName(title: string) {
  const words = title.replace(/\(.*?\)/g, "").split(/\s+/).filter(Boolean);
  let out = "";
  for (const w of words) {
    if ((out + " " + w).trim().length > 30) break;
    out = (out + " " + w).trim();
  }
  return out || title.slice(0, 30);
}

function buildProduct(cat: DemoCategory, row: Row, isFirstDeal: boolean, now: number) {
  const sizeLabel = row.sizes?.length ? row.sizeLabel ?? cat.sizeLabel ?? "Size" : null;
  const [price, mrp] = row.sizePrices?.[0] ?? [row.price, row.mrp];
  const totalStock = row.stock ?? between(12, 240);

  // Variants: every colour × size combination; sizes may carry their own price.
  const colors = row.colors?.length ? row.colors : [null];
  const sizes = row.sizes?.length ? row.sizes : [null];
  const variants: { color: string | null; size: string | null; stock: number; price: number | null; mrp: number | null }[] = [];
  if (row.colors?.length || row.sizes?.length) {
    const each = Math.max(1, Math.floor(totalStock / (colors.length * sizes.length)));
    sizes.forEach((size, si) => {
      const sp = row.sizePrices?.[si];
      for (const color of colors) variants.push({ color, size, stock: each, price: sp && si > 0 ? sp[0] : null, mrp: sp && si > 0 ? sp[1] : null });
    });
    variants[0].stock += Math.max(0, totalStock - each * variants.length);
    // A couple of sold-out options make the size picker realistic.
    if (variants.length > 4 && rand() < 0.4) variants[variants.length - 1].stock = 0;
  }
  const stock = variants.length ? variants.reduce((s, v) => s + v.stock, 0) : totalStock;

  const specs: Record<string, string> = { Brand: row.brand, ...row.specs };
  if (sizeLabel && row.sizes!.length > 1 && !specs[`${sizeLabel} Options`]) specs[`${sizeLabel} Options`] = row.sizes!.join(", ");
  if (row.colors?.length && !specs.Colour) specs["Colour Options"] = row.colors.join(", ");
  for (const [k, v] of Object.entries(cat.defaults ?? {})) if (!specs[k]) specs[k] = v;

  const subBullets = cat.subs[row.sub] ?? [];
  const glance = Object.entries(row.specs).filter(([k]) => !["ISBN"].includes(k)).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(" · ");
  const closing = specs.Warranty ? `Backed by ${specs.Warranty.charAt(0).toLowerCase()}${specs.Warranty.slice(1)} and 7-day easy returns` : "7-day easy returns and secure, tamper-proof packaging";
  const bullets = [...subBullets, `At a glance — ${glance}`, closing];
  const description = `${row.title} from ${row.brand}. ${subBullets[0] ?? ""}${subBullets[1] ? `, and ${subBullets[1].charAt(0).toLowerCase()}${subBullets[1].slice(1)}` : ""}.${subBullets[2] ? ` ${subBullets[2]}.` : ""} Sold and shipped by Dukan with easy 7-day returns.`;

  const images = [0, 1, 2, 3].map((v) => ph(shortName(row.title), row.emoji, cat.color, v));
  const created = row.isNew ? now - between(2, 20) * DAY : now - between(35, 220) * DAY;
  const dealEndsAt = row.deal ? new Date(now + (isFirstDeal ? between(5, 20) : between(28, 80)) * 3600_000) : null;

  return {
    data: {
      slug: slugify(row.title),
      title: row.title,
      brand: row.brand,
      description,
      bullets,
      specs,
      images,
      price,
      mrp,
      discount: Math.round(((mrp - price) / mrp) * 100),
      stock,
      subcategory: row.sub,
      sizeLabel,
      attributes: deriveAttributes(cat.filterKeys, specs, variants, sizeLabel),
      deliveryDays: between(cat.deliveryDays[0], cat.deliveryDays[1]),
      isFeatured: !!row.choice,
      dealEndsAt,
      createdAt: new Date(created),
    },
    variants,
  };
}

async function main() {
  console.log("🌱 Seeding Dukan demo catalogue…");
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
  const reviewerHash = await bcrypt.hash(`Reviewer-${Date.now()}-${Math.random()}`, 10); // demo reviewers can't sign in
  await prisma.user.createMany({
    data: demoReviewers.map((name, i) => ({ name, email: `reviewer${i + 1}@dukan.example`, passwordHash: reviewerHash })),
  });
  const reviewers = await prisma.user.findMany({ where: { email: { startsWith: "reviewer" } }, orderBy: { email: "asc" } });

  const now = Date.now();
  const all: Built[] = [];

  for (const [ci, cat] of demoCategories.entries()) {
    const category = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        color: cat.color,
        description: cat.description,
        subcategories: Object.keys(cat.subs),
        filterKeys: cat.filterKeys,
        sort: ci,
        image: `/api/placeholder?${new URLSearchParams({ t: "", e: cat.icon, c: cat.color.replace("#", ""), v: "3", n: "0" }).toString()}`,
      },
    });

    // Sales decide the two "Best Seller" badges in each category.
    const sales = cat.products.map((r) => between(40, 900) + (r.choice ? 600 : 0) + (r.deal ? 200 : 0));
    const bestSellers = new Set([...sales.keys()].sort((a, b) => sales[b] - sales[a]).slice(0, 2));
    let firstDeal = true;

    for (const [pi, row] of cat.products.entries()) {
      const { data, variants } = buildProduct(cat, row, row.deal === true && firstDeal, now);
      if (row.deal) firstDeal = false;
      const badges = [...(bestSellers.has(pi) ? ["Best Seller"] : []), ...(row.choice ? ["Dukan's Choice"] : [])];

      // Ratings: a target average of 3.5–4.8 across a realistic number of ratings, with 3–5 written reviews.
      const target = Math.round((3.5 + rand() * 1.3) * 10) / 10;
      const total = Math.round(Math.exp(Math.log(30) + rand() * (Math.log(row.price > 20000 ? 2500 : 24000) - Math.log(30))));
      const n = between(3, 5);
      const written: { userId: string; rating: number; title: string; body: string; verified: boolean; helpful: number; createdAt: Date }[] = [];
      const used = new Set<number>();
      for (let r = 0; r < n; r++) {
        let ri = between(0, reviewers.length - 1);
        while (used.has(ri)) ri = (ri + 1) % reviewers.length;
        used.add(ri);
        const rating = Math.min(5, Math.max(3, Math.round(target + (rand() - 0.5) * 1.6)));
        const t = pick(demoReviewTemplates[rating]);
        written.push({
          userId: reviewers[ri].id,
          rating,
          title: t.title,
          body: t.body.replace("{line}", pick(cat.reviewLines)),
          verified: rand() > 0.15,
          helpful: between(0, 60),
          createdAt: new Date(now - between(3, 150) * DAY),
        });
      }
      const writtenSum = written.reduce((s, w) => s + w.rating, 0);
      const baseCount = Math.max(0, total - n);
      const baseSum = Math.min(baseCount * 5, Math.max(baseCount, Math.round(target * total) - writtenSum));
      const rating = Math.round(((baseSum + writtenSum) / (baseCount + n)) * 10) / 10;

      const product = await prisma.product.create({
        data: {
          ...data,
          categoryId: category.id,
          badges,
          salesCount: sales[pi],
          rating,
          reviewCount: baseCount + n,
          baseRatingCount: baseCount,
          baseRatingSum: baseSum,
          variants: variants.length ? { create: variants } : undefined,
          reviews: { create: written },
        },
        include: { variants: { orderBy: { id: "asc" }, take: 1 } },
      });
      const v = product.variants[0];
      all.push({
        id: product.id,
        title: product.title,
        price: v?.price ?? product.price,
        mrp: v?.mrp ?? product.mrp,
        images: product.images,
        variant: v ? { id: v.id, label: [v.color, v.size].filter(Boolean).join(" / ") } : null,
      });

      if (pi % 3 === 0) {
        for (const q of questionTemplates.slice(0, 2 + (pi % 2))) {
          await prisma.question.create({
            data: { productId: product.id, userId: pick(reviewers).id, text: q.text, answer: q.answer, answeredAt: q.answer ? new Date() : null },
          });
        }
      }
    }
  }

  await prisma.coupon.createMany({ data: coupons.map((c) => ({ ...c, isActive: true })) });
  await prisma.banner.createMany({ data: banners.map((b, i) => ({ ...b, sort: i, isActive: true })) });

  // Demo orders for the customer in every stage: Ordered, Shipped, Delivered, Returned and more.
  const address = await prisma.address.findFirstOrThrow({ where: { userId: customer.id, isDefault: true } });
  const snapshot = { fullName: address.fullName, mobile: address.mobile, pincode: address.pincode, line1: address.line1, line2: address.line2, landmark: address.landmark, city: address.city, state: address.state };
  const statuses: OrderStatus[] = ["DELIVERED", "RETURNED", "DELIVERED", "DELIVERED", "RETURN_REQUESTED", "CANCELLED", "DELIVERED", "SHIPPED", "OUT_FOR_DELIVERY", "PACKED", "SHIPPED", "ORDERED", "ORDERED"];
  const flow: OrderStatus[] = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
  const methods: PaymentMethod[] = ["UPI", "CARD", "COD", "NETBANKING"];
  const affordable = all.filter((p) => p.price <= 5000);
  for (let i = 0; i < statuses.length; i++) {
    const status = statuses[i];
    const created = new Date(now - (statuses.length - i) * 2.2 * DAY);
    const items = [pick(affordable), pick(affordable)].filter((v, idx, arr) => arr.findIndex((x) => x.id === v.id) === idx);
    const lines = items.map((p) => ({ productId: p.id, variantId: p.variant?.id ?? null, variantLabel: p.variant?.label ?? null, title: p.title, image: p.images[0], price: p.price, mrp: p.mrp, quantity: between(1, 2) }));
    const itemsTotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const deliveryCharge = itemsTotal >= 499 ? 0 : 40;
    const method = methods[i % methods.length];
    const events: { status: OrderStatus; createdAt: Date }[] = [];
    const at = (h: number) => new Date(created.getTime() + h * 3600_000);
    if (status === "CANCELLED") events.push({ status: "ORDERED", createdAt: created }, { status: "CANCELLED", createdAt: at(2) });
    else {
      const last = ["RETURNED", "RETURN_REQUESTED"].includes(status) ? "DELIVERED" : status;
      for (let s = 0; s <= flow.indexOf(last); s++) events.push({ status: flow[s], createdAt: at(s * 18) });
      if (status === "RETURN_REQUESTED" || status === "RETURNED") events.push({ status: "RETURN_REQUESTED", createdAt: at(96) });
      if (status === "RETURNED") events.push({ status: "RETURNED", createdAt: at(140) });
    }
    const delivered = ["DELIVERED", "RETURN_REQUESTED", "RETURNED"].includes(status);
    const paymentStatus =
      status === "RETURNED" || (status === "CANCELLED" && method !== "COD") ? "REFUNDED" : method === "COD" && !delivered ? "PENDING" : "PAID";
    await prisma.order.create({
      data: {
        orderNumber: `DK-DEMO-${String(100001 + i)}`,
        userId: customer.id,
        status,
        paymentMethod: method,
        paymentStatus,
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

  await prisma.wishlistItem.createMany({ data: [all[0], all[30], all[60], all[150]].map((p) => ({ userId: customer.id, productId: p.id })) });

  console.log(`✅ Seeded ${all.length} products in ${demoCategories.length} categories.`);
  console.log(`   Admin:    ${admin.email} / ${process.env.ADMIN_PASSWORD ? "(your ADMIN_PASSWORD)" : adminPassword}`);
  console.log(`   Customer: customer@dukan.example / Customer@123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
