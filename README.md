# 🛍️ Dukan — All in one place

> **All in one place — no need to search anywhere else.**

Dukan is a full-stack, mobile-first e-commerce marketplace for India (prices in ₹), built with **Next.js 15 (App Router) + Tailwind CSS + Prisma + PostgreSQL**. It covers the whole shopping journey: browsing and search, product pages, cart, a multi-step checkout with Razorpay (test mode) or Cash on Delivery, customer accounts with order tracking, returns and PDF invoices, and a role-protected admin dashboard.

The store opens with **58 sample products in 9 categories**, plus reviews, Q&A, coupons, banners and demo orders.

---

## ✨ Features

| Area | What's included |
|---|---|
| **Header & nav** | Dukan wordmark logo, "Deliver to" PIN selector, search with category dropdown and live autocomplete (keyboard-navigable), Account & Lists menu, Returns & Orders, cart count, secondary nav, "All" side drawer, mobile bottom navigation |
| **Home** | Auto-sliding hero carousel (managed from admin), category grid, Today's Deals with countdown timers and % off badges, Best Sellers, Recommended for You, Recently Viewed, footer with "Back to top", link columns, social links and copyright |
| **Listing / search** | Filters for category, dual-thumb price slider, rating, brand (with counts), discount % and availability. Sorting, pagination, "1–24 of N results", and a friendly "No results found" state |
| **Product page** | Gallery with thumbnails and zoom on hover, brand link, rating, price/MRP/discount, "Inclusive of all taxes", size and colour variants with per-variant stock, quantity, stock status ("Only 3 left"), delivery estimate by PIN code, Add to Cart, Buy Now, Wishlist, bullet points, specifications table, Frequently bought together, Similar products, Q&A, ratings breakdown, reviews with photos, "Helpful" votes, and "Write a review" for verified buyers only. Includes JSON-LD for SEO |
| **Cart** | Change quantity, delete, Save for later, Move to cart, coupon codes, free-delivery progress bar ("Add ₹199 more for FREE delivery"), live price and stock refresh |
| **Checkout** | Steps: Delivery Address → Payment Method → Review → Place Order. Saved addresses, a validated new-address form (name, 10-digit mobile, 6-digit PIN, address lines, city, state). Payment by UPI, Card or Net Banking through **Razorpay test mode**, or **Cash on Delivery**. Order summary, confirmation page and confirmation email |
| **Accounts** | Email/password sign-up and sign-in, **Google sign-in**, forgot/reset password by email, Your Orders (tabs, details, tracking timeline Ordered → Packed → Shipped → Out for Delivery → Delivered), cancel, return/refund request, **PDF invoice**, Wishlist, address book, profile/password, notification preferences |
| **Admin** (`/admin`, role-based) | Overview (total sales, orders, AOV, customers, 14-day revenue chart, low-stock alerts, recent orders). Products: add/edit/delete, multiple images (upload or URL), variants, stock, category, price, MRP, deals. Orders: filter, update status with notes, cancel with automatic refund, approve or decline returns with refunds. Also users (promote/demote), review moderation, answering customer questions, coupons and homepage banners |
| **Everywhere** | Toast notifications, skeleton loaders, empty/error/404 states, lazy-loaded optimised images, meta tags, clean URLs (`/product/[slug]`, `/category/[slug]`), `sitemap.xml`, `robots.txt`, skip link, ARIA labels, keyboard navigation, good contrast |

### 🔒 Security
- Passwords hashed with **bcrypt** (cost 12). Password-reset tokens are stored only as SHA-256 hashes and expire after 1 hour.
- All input is validated **on the server with Zod**. The server recalculates prices, stock, coupons and delivery charges from the database, so prices sent by the client are ignored.
- Admin routes are protected twice: by **middleware**, and by a **database role check** in the admin layout, server actions and API routes.
- **No card data touches our server.** Card, UPI and bank details are entered in Razorpay's hosted checkout. Payments are verified with Razorpay's HMAC signature, or by looking the payment up through Razorpay's API (matching order, amount and status).
- Stock is reserved atomically to prevent overselling. Uploads are checked by MIME type, magic bytes and size. Simple rate limits apply to sign-in, sign-up, password reset, orders, questions and uploads. Security headers are set in `next.config.mjs`.

---

## 🧱 Tech stack

- **Frontend:** Next.js 15 (App Router, React 19, Server Components), Tailwind CSS 3
- **Backend:** Next.js Route Handlers (`src/app/api/**`) and Server Actions (account and admin forms)
- **Database:** PostgreSQL via Prisma ORM (works with local Postgres, **Supabase**, Neon or Railway)
- **Auth:** NextAuth.js v4: Credentials (email/password) and Google OAuth, with JWT sessions
- **Payments:** Razorpay (test mode), with a built-in **demo payment simulator** when no keys are set
- **Images:** Cloudinary (unsigned upload preset), falling back to `/public/uploads` in development. Sample products use a built-in SVG placeholder generator (`/api/placeholder`), so no external assets are needed
- **Email:** Nodemailer over any SMTP provider. Without SMTP, emails are printed to the server console
- **PDF invoices:** pdf-lib

---

## 📁 Folder structure

```
.
├── prisma/
│   ├── schema.prisma        # Data model (users, products, variants, orders, reviews, coupons, banners…)
│   ├── seed.ts              # Seeds admin/customer accounts, 58 products, reviews, Q&A, coupons, banners, orders
│   └── seed-data.ts         # The sample catalogue
├── public/                  # favicon, uploads/ (dev image uploads)
└── src/
    ├── middleware.ts        # Protects /account, /checkout, /admin (+ admin role)
    ├── app/
    │   ├── page.tsx                     # Home
    │   ├── search/ category/[slug]/ deals/ best-sellers/ new-arrivals/
    │   ├── product/[slug]/              # Product detail page
    │   ├── cart/ checkout/ order-confirmation/[id]/
    │   ├── signin/ signup/ forgot-password/ reset-password/
    │   ├── account/                     # Orders, order details, wishlist, addresses, profile, notifications
    │   ├── admin/                       # Dashboard, products, orders, users, reviews, coupons, banners (+ actions.ts)
    │   ├── customer-service/
    │   ├── api/                         # Route handlers (auth, orders, payments, wishlist, reviews, upload, admin…)
    │   ├── sitemap.ts robots.ts not-found.tsx error.tsx loading.tsx
    ├── components/
    │   ├── layout/   # Header, search bar, drawer, location, account menu, footer, bottom nav, providers
    │   ├── home/ listing/ product/ pdp/ checkout/ account/ admin/ ui/
    ├── lib/          # prisma, auth, validators, pricing, catalog queries, orders, payments, email, invoice, storage…
    └── types/        # NextAuth type augmentation
```

---

## 🚀 Run locally

### 1. Prerequisites
- **Node.js 18.18+** (20 or 22 recommended)
- **PostgreSQL 14+**: local, Docker, or a free Supabase or Neon database

Quick local database with Docker:
```bash
docker run -d --name dukan-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=dukan -p 5432:5432 postgres:16
```

### 2. Install and configure
```bash
npm install
```
```bash
cp .env.example .env
```
Edit `.env`. At minimum, set `DATABASE_URL` and `NEXTAUTH_SECRET`. You can generate a secret with:
```bash
openssl rand -base64 32
```

### 3. Create the tables and seed sample data
```bash
npm run db:push
```
```bash
npm run db:seed
```

### 4. Start the app
```bash
npm run dev
```
Open http://localhost:3000.

### Demo accounts (created by the seed)
| Role | Email | Password |
|---|---|---|
| Admin | `admin@dukan.example` (or `ADMIN_EMAIL`) | `Admin@123` (or `ADMIN_PASSWORD`) |
| Customer | `customer@dukan.example` | `Customer@123` |

Sample coupons: **WELCOME10**, **FLAT200** and **DUKAN25**.

To wipe the database and reseed at any time:
```bash
npm run db:reset
```

### Try the full flow
1. Browse or search, then add items to the cart (products with sizes or colours ask you to choose first).
2. Apply `WELCOME10`, then select **Proceed to Buy** and sign in as the customer.
3. Choose an address, pick UPI/Card/Net Banking (opens Razorpay, or the demo simulator) or Cash on Delivery, and place the order.
4. Track the order under **Your Orders**. You can cancel it, or download the PDF invoice.
5. Sign in as admin, open **/admin → Orders**, and move the order through Packed → Shipped → Out for delivery → Delivered. The customer can then request a return, write a verified review, and the admin can approve the refund.

---

## 🔑 Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | ✅ | Long random string used to sign sessions |
| `NEXTAUTH_URL` | ✅ in prod | Public URL of the site, e.g. `https://dukan.vercel.app` |
| `NEXT_PUBLIC_SITE_URL` | ✅ in prod | Same public URL (used in emails, sitemap and canonical URLs) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | optional | Turns on "Continue with Google". Redirect URI: `<site>/api/auth/callback/google` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | optional | Razorpay **test** keys (`rzp_test_…`). Without them, a demo payment simulator is used |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | optional | Same key ID, exposed to the browser |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `EMAIL_FROM` | optional | Sends real emails (order confirmations, status updates, password resets). Without them, emails are logged to the console |
| `RESEND_API_KEY` | optional | Sends email through Resend's HTTPS API instead of SMTP (useful where SMTP ports are blocked). Takes priority over SMTP |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_UPLOAD_PRESET` | optional | Image uploads to Cloudinary (unsigned preset). **Needed on Vercel**, because its filesystem is read-only |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | optional (**required on Vercel for sample data**) | Admin account created by the seed |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | optional | `true` shows the demo customer login on the sign-in page in production |

### Razorpay test mode
1. Create a free account at https://dashboard.razorpay.com and switch to **Test Mode**.
2. Copy the test Key ID and Secret into `.env`.
3. At checkout, use Razorpay's test card `4111 1111 1111 1111` (any future expiry and CVV) or the test UPI ID `success@razorpay`.

### Using Supabase instead of local Postgres
Create a project, go to **Project Settings → Database → Connection string (URI)**, and paste it into `DATABASE_URL`, appending `?sslmode=require` if needed. Then run `npm run db:push` and `npm run db:seed` as above. Supabase Storage can replace Cloudinary by changing `src/lib/storage.ts`.

---

## ☁️ Deploy to Vercel

1. Push this repository to GitHub, then on https://vercel.com **import** it as a new project (framework: Next.js).
2. **Add a PostgreSQL database.** In the project, open the **Storage** tab → **Create Database** → **Neon (Postgres)** → **Connect** it to this project (all environments). This adds `DATABASE_URL` for you. Supabase or another Postgres also works: add its connection string yourself as `DATABASE_URL`.
3. In **Settings → Environment Variables**, add:
   - `NEXTAUTH_SECRET`: any long random string.
   - `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL`: your `https://<project>.vercel.app` URL.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the admin login for your store. Choose your own strong password.
   - Optionally, the Razorpay, email, Cloudinary and Google variables.
4. **Redeploy** (**Deployments → ⋯ → Redeploy**). Environment variables only apply to new deployments.
5. **The database is set up automatically during the build.** `scripts/prepare-db.mjs` creates or updates the tables. If the store is empty, it loads the sample catalogue, and you'll see `Empty store — loading sample data…` in the build log. It never deletes existing data, and on later deploys it only syncs the tables. On Vercel it won't load sample data until `ADMIN_PASSWORD` is set, so a public store never uses the default admin password. You don't need to run any commands on your own computer. Without a database, the build still succeeds and the home page shows "Dukan is getting ready".
6. If you use Google sign-in, add `https://<your-domain>/api/auth/callback/google` as an authorised redirect URI in Google Cloud Console.

> For production, consider moving to `prisma migrate` (`npx prisma migrate dev --name init` locally, then `npm run db:migrate` in CI), a shared rate limiter such as Upstash Redis, and a transactional email provider.

---

## 📜 Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and start. `build` first syncs the tables and seeds an empty store when `DATABASE_URL` is set |
| `npm run build:app` | Build without touching the database |
| `npm run typecheck` | TypeScript check |
| `npm run db:push` | Sync the Prisma schema to the database |
| `npm run db:seed` | Seed sample data (this replaces existing data) |
| `npm run db:reset` | Drop all data, recreate the tables and reseed |

---

© 2026 Dukan. All rights reserved.
