# Moonleaf — 3D Storybook Books & Courses (Ages 4–12)

A premium, parent-safe, ad-free animated storybook platform for families in the **US, UK, and France**, built with **Next.js 16**, **Tailwind CSS v4**, **React Three Fiber**, **GSAP**, **Supabase**, **Stripe**, and **Razorpay**.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed in your terminal (default `http://localhost:3000`).

No API keys are required to explore locally—Supabase, Stripe, and Razorpay run in safe, clearly-labeled preview modes until you add credentials to `.env.local`.

## Features & Routes

- **`/`** — 3D Storybook Home Page (Book Island, waving cursor-tracking owl **Ollie**, GSAP scroll flight to Course Island, interactive openable 3D bookshelf, EN/FR toggle, 2D fallback, reduced motion, mute toggle)
- **`/shop`** — Search & filters (type, age, subject, `$` price bands, language, sort)
- **`/product/[id]`** — 3D book preview / sample course lesson player, `$` pricing, wishlist, cart, moderated parent review submission
- **`/wishlist`** — Saved books & courses
- **`/cart`** — Quantity controls, server-validated coupons (`STORY10`, `WELCOME15`, `MOONLEAF5`), USD tax calculation, **Stripe Checkout (US/UK/France)** + **Razorpay (USD)** selector
- **`/invoices/[orderId]`** — Printable PDF invoice
- **`/auth` & `/account`** — Parent-only accounts with verified parental consent, order history, and Child Mode PIN settings (default preview PIN: `2468`)
- **`/library`** — Unlocked story reader, course episodes, interactive quizzes, badges, printable completion certificates
- **`/child`** — Enclosed Child Mode (zero ads, zero prices, zero outside links, numeric 4-digit Parent PIN exit)
- **`/privacy`, `/terms`, `/refund-policy`, `/parental-consent`** — COPPA (US), UK Children's Code / UK GDPR, and GDPR-K / CNIL (France & EU) aligned pages
- **`/admin` & `/api/admin/overview`** — Single-owner Admin Studio locked server-side via `requireOwnerAdmin()` (Supabase session + `OWNER_ADMIN_EMAIL` + `owner_admin` DB role + `aal2` TOTP 2FA). No public admin sign-up.

## Connecting Live Services

1. Copy `.env.example` to `.env.local` (never commit `.env.local`).
2. **Supabase:** Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `OWNER_ADMIN_EMAIL`. Run `supabase/schema.sql` in the SQL Editor, promote your single owner account to `owner_admin` via service role, and enroll a TOTP authenticator app for MFA (`aal2`).
3. **Stripe (US / UK / France):** Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. Point a Stripe webhook to `/api/webhooks/stripe` (`checkout.session.completed`).
4. **Razorpay (optional USD):** Set `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET`.

## Verification

```bash
npx tsc --noEmit
npm run build
```
