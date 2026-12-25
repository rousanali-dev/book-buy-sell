-- Moonleaf (Book Buy & Sell) — Supabase Postgres Schema with Row-Level Security
-- Run this migration inside your Supabase SQL Editor.

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. User Roles (Single-owner admin model — NO public admin sign-up)
create type public.user_role as enum ('parent', 'owner_admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role public.user_role not null default 'parent',
  parental_consent_accepted_at timestamptz,
  parental_consent_version text default '2026-01',
  child_nickname text default 'Little Reader',
  child_pin_hash text, -- store salted hash (scrypt/bcrypt/argon2), NEVER plain text
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enforce AT MOST ONE owner_admin account across the entire database
create unique index single_owner_admin_idx
  on public.profiles ((role))
  where role = 'owner_admin';

-- Prevent clients from escalating their own role via UPDATE/INSERT
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.role = 'owner_admin' and (tg_op = 'INSERT' or old.role <> 'owner_admin') then
    if current_setting('request.jwt.claim.role', true) <> 'service_role' then
      raise exception 'Admin role cannot be self-assigned.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_prevent_role_escalation
  before insert or update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- 3. Products (Books & Courses)
create type public.product_type as enum ('book', 'course');

create table public.products (
  id text primary key,
  type public.product_type not null,
  title text not null,
  author_or_instructor text not null,
  age_group text not null check (age_group in ('4–6', '7–9', '10–12')),
  subject text not null,
  language text not null default 'English',
  price_usd integer not null check (price_usd >= 0),
  original_price_usd integer,
  tax_rate numeric(4,2) not null default 0.00, -- 0% printed books, 8% estimated tax on digital courses
  cover_image text not null,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Coupons
create table public.coupons (
  code text primary key,
  discount_type text not null check (discount_type in ('percent', 'flat')),
  discount_value integer not null check (discount_value > 0),
  min_order_usd integer not null default 0,
  active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Orders & Order Items (Razorpay)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  user_id uuid not null references public.profiles (id) on delete restrict,
  subtotal_usd integer not null,
  discount_usd integer not null default 0,
  tax_usd integer not null default 0,
  total_usd integer not null,
  coupon_code text references public.coupons (code),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded', 'failed')),
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null references public.products (id),
  title text not null,
  unit_price_usd integer not null,
  quantity integer not null default 1 check (quantity > 0)
);

-- 6. Reviews (Parent-submitted, Admin-moderated)
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  parent_name text not null,
  city text not null default 'US / UK / France',
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Learning Progress, Badges & Certificates
create table public.course_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id text not null references public.products (id) on delete cascade,
  completed_lessons text[] not null default '{}',
  quiz_score integer,
  certificate_issued_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- 8. Homepage Banners (Managed by Owner Admin)
create table public.homepage_banners (
  id text primary key,
  announcement text not null default '',
  hero_title text not null,
  hero_subtitle text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 9. Row-Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.course_progress enable row level security;
alter table public.homepage_banners enable row level security;

-- Helper: check if caller is the single verified owner_admin with MFA (aal2)
create or replace function public.is_owner_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'owner_admin'
      and (auth.jwt() ->> 'aal') = 'aal2'
  );
$$;

-- Profiles: parents read/update own profile; owner admin reads all
create policy "profiles_self_select" on public.profiles for select using (id = auth.uid() or public.is_owner_admin());
create policy "profiles_self_update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- Products: public read active; only owner_admin writes
create policy "products_public_read" on public.products for select using (active = true or public.is_owner_admin());
create policy "products_admin_write" on public.products for all using (public.is_owner_admin()) with check (public.is_owner_admin());

-- Coupons: only owner_admin manages directly (validation happens server-side)
create policy "coupons_admin_all" on public.coupons for all using (public.is_owner_admin()) with check (public.is_owner_admin());

-- Orders: parents see own orders; owner_admin sees all
create policy "orders_owner_read" on public.orders for select using (user_id = auth.uid() or public.is_owner_admin());
create policy "order_items_owner_read" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_owner_admin()))
);

-- Reviews: public reads approved; parents insert pending; owner_admin moderates
create policy "reviews_public_read_approved" on public.reviews for select using (approved = true or user_id = auth.uid() or public.is_owner_admin());
create policy "reviews_parent_insert" on public.reviews for insert with check (auth.uid() = user_id and approved = false);
create policy "reviews_admin_manage" on public.reviews for all using (public.is_owner_admin()) with check (public.is_owner_admin());

-- Progress: strictly private to the family account
create policy "progress_self_all" on public.course_progress for all using (user_id = auth.uid() or public.is_owner_admin()) with check (user_id = auth.uid() or public.is_owner_admin());

-- Banners: public read; owner_admin edits
create policy "banners_public_read" on public.homepage_banners for select using (true);
create policy "banners_admin_write" on public.homepage_banners for all using (public.is_owner_admin()) with check (public.is_owner_admin());

-- Seed default coupons
insert into public.coupons (code, discount_type, discount_value, min_order_usd, active)
values
  ('STORY10', 'percent', 10, 0, true),
  ('WELCOME15', 'percent', 15, 0, true),
  ('MOONLEAF5', 'flat', 5, 20, true)
on conflict (code) do nothing;
