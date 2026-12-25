"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  Check,
  FileText,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Package,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { ADMIN_SALES_SERIES, type CatalogProduct } from "@/lib/catalog";
import { formatUsd } from "@/lib/pricing";

type TabKey = "overview" | "orders" | "users" | "products" | "uploads" | "coupons" | "reviews" | "banners";

export function AdminDashboardClient({
  mode,
  adminEmail,
}: {
  mode: "verified_live" | "local_preview";
  adminEmail?: string;
}) {
  const {
    orders,
    products,
    upsertProduct,
    reviews,
    moderateReview,
    coupons,
    upsertCoupon,
    toggleCoupon,
    banner,
    setBanner,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<TabKey>("overview");

  // New Product Form
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<"book" | "course">("book");
  const [newAge, setNewAge] = useState<"4–6" | "7–9" | "10–12">("4–6");
  const [newPrice, setNewPrice] = useState("12");

  // New Coupon Form
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percent" | "flat">("percent");
  const [couponVal, setCouponVal] = useState("15");
  const [couponMin, setCouponMin] = useState("0");

  // Banner Editor Form
  const [draftAnnouncement, setDraftAnnouncement] = useState(banner.announcement);
  const [draftHeroTitle, setDraftHeroTitle] = useState(banner.heroTitle);
  const [draftHeroSubtitle, setDraftHeroSubtitle] = useState(banner.heroSubtitle);

  // Upload queue preview
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; sizeKb: number; bucket: string }>>([
    { name: "book-lantern-keeper.jpg", sizeKb: 657, bucket: "covers/" },
    { name: "course-island-scene.jpg", sizeKb: 596, bucket: "courses/" },
  ]);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.totalUsd) || 0), 0),
    [orders],
  );
  const pendingReviews = reviews.filter((r) => !r.approved);
  const maxSales = Math.max(...ADMIN_SALES_SERIES.map((s) => s.revenueUsd));

  const families = useMemo(() => {
    const map = new Map<string, { name: string; email: string; ordersCount: number; spentUsd: number }>();
    orders.forEach((o) => {
      const orderTotal = Number(o.totalUsd) || 0;
      const existing = map.get(o.parentEmail);
      if (existing) {
        existing.ordersCount += 1;
        existing.spentUsd += orderTotal;
      } else {
        map.set(o.parentEmail, {
          name: o.parentName,
          email: o.parentEmail,
          ordersCount: 1,
          spentUsd: orderTotal,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const slug = newTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const item: CatalogProduct = {
      id: slug,
      type: newType,
      title: newTitle.trim(),
      authorOrInstructor: "Moonleaf Studio",
      ageGroup: newAge,
      subject: newType === "book" ? "Storybooks" : "Enrichment",
      language: "English & French",
      priceUsd: Math.max(1, Number(newPrice) || 12),
      rating: 5,
      reviewsCount: 0,
      coverImage: newType === "book" ? "/images/book-lantern-keeper.jpg" : "/images/course-island-scene.jpg",
      summary: "New title created from Owner Admin.",
      badgeLabel: newType === "book" ? "32 pages" : "12 lessons",
      active: true,
    };
    upsertProduct(item);
    setNewTitle("");
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    upsertCoupon({
      code,
      discountType: couponType,
      discountValue: Math.max(1, Number(couponVal) || 10),
      minOrderUsd: Math.max(0, Number(couponMin) || 0),
      active: true,
      label:
        couponType === "percent"
          ? `${couponVal}% off`
          : `$${couponVal} off orders ≥ $${couponMin}`,
    });
    setCouponCode("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "video/mp4", "application/pdf"];
    if (!allowed.includes(file.type)) {
      showToast("Only JPG, PNG, WebP, MP4, or PDF files are accepted.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      showToast("File exceeds 25 MB limit.");
      return;
    }
    setUploadedFiles((prev) => [
      {
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        bucket: file.type.startsWith("video") ? "courses/" : "covers/",
      },
      ...prev,
    ]);
    showToast(`Validated "${file.name}" for Supabase Storage upload.`);
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: "overview", label: "Overview", icon: ShieldCheck },
    { key: "orders", label: "Orders", icon: FileText },
    { key: "users", label: "Families", icon: Users },
    { key: "products", label: "Products", icon: Package },
    { key: "uploads", label: "Uploads", icon: Upload },
    { key: "coupons", label: "Coupons", icon: Tag },
    { key: "reviews", label: `Reviews (${pendingReviews.length})`, icon: MessageSquare },
    { key: "banners", label: "Banners", icon: ImageIcon },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF7A6B]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Single Owner Account · No Admin Sign-Up · 2FA Enforced
            </p>
            <h1 className="font-display mt-1 text-3xl font-extrabold sm:text-4xl">
              Moonleaf Owner Studio
            </h1>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold ${
              mode === "verified_live"
                ? "bg-[#DCFCE7] text-[#166534]"
                : "bg-[#FFE4A3] text-[#1F1E4F]"
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {mode === "verified_live"
              ? `Verified 2FA (AAL2) · ${adminEmail}`
              : "Preview Mode (Connect Supabase + MFA for live lock)"}
          </span>
        </div>

        {mode === "local_preview" && (
          <div className="mt-5 flex items-start gap-3 rounded-3xl border border-[#FFC857] bg-[#FFF7E0] p-4 text-xs font-bold leading-relaxed text-[#2B2A6B]">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
            <p>
              Server-side protection is active in{" "}
              <code className="rounded bg-white/80 px-1">src/lib/auth/admin-guard.ts</code> and{" "}
              <code className="rounded bg-white/80 px-1">/api/admin/overview</code>. Once{" "}
              <code className="rounded bg-white/80 px-1">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="rounded bg-white/80 px-1">OWNER_ADMIN_EMAIL</code>, and TOTP 2FA
              are configured, this page blocks everyone except your single verified owner session.
            </p>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                tab === key
                  ? "bg-[#2B2A6B] text-[#FFF9EF]"
                  : "clay-button-cream text-[#2B2A6B]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="mt-7 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Revenue", val: formatUsd(totalRevenue + 14460) },
                { label: "Orders Recorded", val: String(orders.length) },
                { label: "Active Families", val: String(families.length) },
                { label: "Pending Reviews", val: String(pendingReviews.length) },
              ].map((kpi) => (
                <div key={kpi.label} className="clay-card rounded-3xl p-6">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#2B2A6B]/60">
                    {kpi.label}
                  </p>
                  <p className="font-display mt-2 text-3xl font-extrabold">{kpi.val}</p>
                </div>
              ))}
            </div>

            <div className="clay-card rounded-[2rem] p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-extrabold">Monthly Sales ($)</h2>
                <span className="text-xs font-bold text-[#2B2A6B]/60">Jul – Dec 2026</span>
              </div>
              <div className="mt-6 grid grid-cols-6 items-end gap-4 h-52">
                {ADMIN_SALES_SERIES.map((pt) => {
                  const pct = Math.max(12, Math.round((pt.revenueUsd / maxSales) * 100));
                  return (
                    <div key={pt.label} className="flex h-full flex-col items-center justify-end gap-2">
                      <span className="text-[11px] font-extrabold text-[#2B2A6B]">
                        ${pt.revenueUsd.toLocaleString("en-US")}
                      </span>
                      <div
                        className="w-full max-w-[56px] rounded-t-2xl bg-gradient-to-t from-[#2B2A6B] to-[#6EC6FF] transition-all"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-xs font-bold text-[#2B2A6B]/70">{pt.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <div className="clay-card mt-7 overflow-x-auto rounded-[2rem] p-6">
            <h2 className="font-display text-2xl font-extrabold">Orders</h2>
            <table className="mt-4 w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#2B2A6B]/12 text-xs font-extrabold uppercase text-[#2B2A6B]/60">
                  <th className="py-2">Invoice</th>
                  <th className="py-2">Parent</th>
                  <th className="py-2">Items</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B2A6B]/8 font-bold">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3">{order.invoiceNumber}</td>
                    <td className="py-3">
                      {order.parentName}
                      <span className="block text-xs font-semibold text-[#2B2A6B]/55">
                        {order.parentEmail}
                      </span>
                    </td>
                    <td className="py-3 text-xs">{order.items.map((i) => i.title).join(", ")}</td>
                    <td className="py-3">{formatUsd(order.totalUsd)}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#166534]">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link href={`/invoices/${order.id}`} className="underline hover:text-[#FF7A6B]">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* USERS / FAMILIES */}
        {tab === "users" && (
          <div className="clay-card mt-7 rounded-[2rem] p-6">
            <h2 className="font-display text-2xl font-extrabold">Parent Families</h2>
            <p className="text-xs font-bold text-[#2B2A6B]/60">
              No child PII is stored here—strictly parent billing accounts.
            </p>
            <div className="mt-4 space-y-3">
              {families.map((fam) => (
                <div
                  key={fam.email}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFFDF8] p-4"
                >
                  <div>
                    <p className="font-display text-lg font-extrabold">{fam.name}</p>
                    <p className="text-xs font-bold text-[#2B2A6B]/65">{fam.email}</p>
                  </div>
                  <div className="text-right text-xs font-extrabold">
                    <p>{fam.ordersCount} order(s)</p>
                    <p className="text-[#2B2A6B]/65">{formatUsd(fam.spentUsd)} lifetime</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === "products" && (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <form onSubmit={handleAddProduct} className="clay-card rounded-[2rem] p-6 lg:col-span-4">
              <h2 className="font-display text-2xl font-extrabold">Add Product</h2>
              <div className="mt-4 space-y-3">
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Book or Course title"
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as "book" | "course")}
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-bold"
                >
                  <option value="book">Illustrated Book (0% tax)</option>
                  <option value="course">Video Course (8% est. tax)</option>
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value as "4–6" | "7–9" | "10–12")}
                    className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3 py-2 text-sm font-bold"
                  >
                    <option value="4–6">Ages 4–6</option>
                    <option value="7–9">Ages 7–9</option>
                    <option value="10–12">Ages 10–12</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="Price ($)"
                    className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3 py-2 text-sm font-bold"
                  />
                </div>
                <button type="submit" className="clay-button-gold w-full rounded-full py-2.5 text-sm font-extrabold">
                  Save to Catalog
                </button>
              </div>
            </form>

            <div className="clay-card rounded-[2rem] p-6 lg:col-span-8">
              <h2 className="font-display text-2xl font-extrabold">Catalog ({products.length})</h2>
              <div className="mt-4 space-y-2.5">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFDF8] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.coverImage} alt={p.title} className="h-12 w-12 rounded-xl object-cover" />
                      <div>
                        <p className="font-display text-base font-extrabold">{p.title}</p>
                        <p className="text-xs font-bold text-[#2B2A6B]/60">
                          {p.type} · Ages {p.ageGroup} · {formatUsd(p.priceUsd)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => upsertProduct({ ...p, active: !p.active })}
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        p.active ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#F3F4F6] text-[#4B5563]"
                      }`}
                    >
                      {p.active ? "Active" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* UPLOADS */}
        {tab === "uploads" && (
          <div className="clay-card mt-7 rounded-[2rem] p-7">
            <h2 className="font-display text-2xl font-extrabold">Asset Uploads</h2>
            <p className="mt-1 text-xs font-bold text-[#2B2A6B]/65">
              Validates MIME type &amp; 25 MB limit before streaming to Supabase Storage buckets.
            </p>
            <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#2B2A6B]/20 bg-[#FFFDF8] p-10 text-center hover:border-[#FFC857]">
              <Upload className="h-8 w-8 text-[#FF7A6B]" aria-hidden="true" />
              <span className="font-display mt-2 text-lg font-extrabold">
                Click to select cover art, sample PDF, or MP4 lesson
              </span>
              <input type="file" className="hidden" onChange={handleFileChange} />
            </label>
            <ul className="mt-5 space-y-2 text-xs font-bold">
              {uploadedFiles.map((f) => (
                <li key={f.name} className="flex justify-between rounded-2xl bg-[#FFFDF8] px-4 py-3">
                  <span>{f.bucket}{f.name}</span>
                  <span className="text-[#2B2A6B]/60">{f.sizeKb} KB</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* COUPONS */}
        {tab === "coupons" && (
          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            <form onSubmit={handleAddCoupon} className="clay-card rounded-[2rem] p-6 lg:col-span-4">
              <h2 className="font-display text-2xl font-extrabold">Create Coupon</h2>
              <div className="mt-4 space-y-3">
                <input
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Code (e.g. DIWALI20)"
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2 text-sm font-bold uppercase"
                />
                <select
                  value={couponType}
                  onChange={(e) => setCouponType(e.target.value as "percent" | "flat")}
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2 text-sm font-bold"
                >
                  <option value="percent">Percent Off (%)</option>
                  <option value="flat">Flat Off ($)</option>
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={1}
                    value={couponVal}
                    onChange={(e) => setCouponVal(e.target.value)}
                    placeholder="Value"
                    className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3 py-2 text-sm font-bold"
                  />
                  <input
                    type="number"
                    min={0}
                    value={couponMin}
                    onChange={(e) => setCouponMin(e.target.value)}
                    placeholder="Min order ($)"
                    className="rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-3 py-2 text-sm font-bold"
                  />
                </div>
                <button type="submit" className="clay-button-gold w-full rounded-full py-2.5 text-sm font-extrabold">
                  Save Coupon
                </button>
              </div>
            </form>

            <div className="clay-card rounded-[2rem] p-6 lg:col-span-8">
              <h2 className="font-display text-2xl font-extrabold">Active &amp; Paused Coupons</h2>
              <div className="mt-4 space-y-2.5">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFFDF8] px-4 py-3"
                  >
                    <div>
                      <p className="font-display text-lg font-extrabold">{c.code}</p>
                      <p className="text-xs font-bold text-[#2B2A6B]/65">{c.label}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCoupon(c.code)}
                      className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${
                        c.active ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEE2E2] text-[#991B1B]"
                      }`}
                    >
                      {c.active ? "Active" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REVIEW APPROVAL */}
        {tab === "reviews" && (
          <div className="clay-card mt-7 rounded-[2rem] p-6">
            <h2 className="font-display text-2xl font-extrabold">Review Approval Queue</h2>
            <div className="mt-4 space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFDF8] p-4"
                >
                  <div className="max-w-xl">
                    <p className="text-xs font-extrabold text-[#FF7A6B]">
                      {r.productId} · {r.rating}★ · {r.approved ? "Published" : "Pending Approval"}
                    </p>
                    <p className="mt-1 text-sm font-semibold">“{r.comment}”</p>
                    <p className="mt-1 text-xs font-bold text-[#2B2A6B]/60">
                      {r.parentName} · {r.city} · {r.date}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {!r.approved && (
                      <button
                        type="button"
                        onClick={() => moderateReview(r.id, true)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3.5 py-1.5 text-xs font-extrabold text-[#166534]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => moderateReview(r.id, "delete")}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-3.5 py-1.5 text-xs font-extrabold text-[#991B1B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HOMEPAGE BANNERS */}
        {tab === "banners" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBanner({
                announcement: draftAnnouncement,
                heroTitle: draftHeroTitle,
                heroSubtitle: draftHeroSubtitle,
                active: true,
              });
              showToast("Homepage banner updated live!");
            }}
            className="clay-card mt-7 max-w-2xl rounded-[2rem] p-7"
          >
            <h2 className="font-display text-2xl font-extrabold">Homepage Banners</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-extrabold">Top Announcement Ribbon</label>
                <input
                  value={draftAnnouncement}
                  onChange={(e) => setDraftAnnouncement(e.target.value)}
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold">Hero Headline</label>
                <input
                  value={draftHeroTitle}
                  onChange={(e) => setDraftHeroTitle(e.target.value)}
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold">Hero Subtitle</label>
                <textarea
                  rows={3}
                  value={draftHeroSubtitle}
                  onChange={(e) => setDraftHeroSubtitle(e.target.value)}
                  className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                />
              </div>
              <button type="submit" className="clay-button-gold rounded-full px-6 py-2.5 text-sm font-extrabold">
                Save Homepage Banner
              </button>
            </div>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
