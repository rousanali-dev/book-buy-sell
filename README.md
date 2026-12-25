# Moonleaf — 3D Storybook Books & Courses (Ages 4–12)

A premium, parent-safe, ad-free animated storybook platform for families in the **US, UK, and France**, built with **Next.js 16**, **Tailwind CSS v4**, **React Three Fiber**, **GSAP**, **Supabase**, and **Razorpay**.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed in your terminal (default `http://localhost:3000`).

No API keys are required to explore the app locally—Supabase and Razorpay run in safe, clearly-labeled preview modes until you copy `.env.example` to `.env.local` and fill in your credentials.

## Routes

### Public & Parent Views
- `/` — 3D Storybook Home Page (Book Island, waving cursor-tracking owl **Ollie**, GSAP scroll flight to Course Island, interactive openable 3D bookshelf, age groups, bestsellers, courses, reviews, safety promise, FAQ)
- `/shop` — Full catalog search & filters (type, age, subject, $ price, language, sort)
- `/product/[id]` — 3D book preview / course sample lesson player, $ pricing, wishlist, cart, and moderated parent review submission
- `/wishlist` — Saved books & courses
- `/cart` — Quantity controls, server-validated coupons (`STORY10`, `WELCOME15`, `MOONLEAF5`), USD tax calculation, Razorpay checkout
- `/invoices/[orderId]` — Printable PDF invoice
- `/auth` — Parent-only Sign Up / Sign In with Verified Parental Consent & Child Mode PIN setup
- `/account` — Parent dashboard, Child Mode PIN controls, order & invoice history
- `/library` — Unlocked books reader, course episodes, interactive quizzes, badges, printable certificates
- `/child` — Enclosed Child Mode (zero ads, zero prices, zero outside links, numeric 4-digit Parent PIN exit; default preview PIN: `2468`)
- `/privacy`, `/terms`, `/refund-policy`, `/parental-consent` — Dedicated safety & legal pages

### Single-Owner Admin (`/admin` & `/api/admin/overview`)
- Locked server-side via `src/lib/auth/admin-guard.ts`:
  1. Authenticated Supabase session
  2. Email matches `OWNER_ADMIN_EMAIL`
  3. `profiles.role === 'owner_admin'` (DB unique index allows at most **one** owner account; trigger prevents self-escalation)
  4. Verified TOTP 2FA (`aal2` MFA level)
- Includes sales chart ($), orders, parent families, products CRUD, asset upload validator, coupons, review approval queue, and homepage banners editor.

## Connecting Supabase & Razorpay

1. Copy `.env.example` to `.env.local` and fill in your keys (never commit `.env.local`).
2. Run `supabase/schema.sql` in your Supabase SQL Editor.
3. Promote your single owner account to `owner_admin` via the Supabase service role and enroll a TOTP authenticator app for MFA (`aal2`).
4. Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` to enable live Razorpay order creation and `HMAC-SHA256` signature verification.

## Verification

```bash
npx tsc --noEmit
npm run build
```
