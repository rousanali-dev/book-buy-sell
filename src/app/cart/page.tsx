"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import {
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useApp } from "@/components/AppProvider";
import { calculateOrderTotals, formatUsd } from "@/lib/pricing";
import { UI_COPY } from "@/lib/i18n";

export default function CartPage() {
  const router = useRouter();
  const {
    locale,
    cart,
    products,
    updateCartQty,
    removeFromCart,
    clearCart,
    appliedCoupon,
    setAppliedCoupon,
    coupons,
    parent,
    recordOrder,
    showToast,
  } = useApp();

  const t = UI_COPY[locale];

  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "razorpay">("stripe");
  const [couponInput, setCouponInput] = useState(appliedCoupon);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [parentName, setParentName] = useState(parent?.fullName ?? "");
  const [parentEmail, setParentEmail] = useState(parent?.email ?? "");
  const [consentChecked, setConsentChecked] = useState(Boolean(parent?.consentAcceptedAt));
  const [checkingOut, setCheckingOut] = useState(false);

  const lines = useMemo(() => {
    return cart
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        return {
          product,
          quantity: entry.quantity,
          id: product.id,
          type: product.type,
          unitPriceUsd: product.priceUsd,
        };
      })
      .filter((l): l is NonNullable<typeof l> => l !== null);
  }, [cart, products]);

  const totals = useMemo(
    () => calculateOrderTotals(lines, appliedCoupon, coupons),
    [lines, appliedCoupon, coupons],
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon("");
      setCouponMessage(null);
      return;
    }

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })),
          couponCode: code,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon("");
        setCouponMessage(data.error ?? "Coupon unavailable.");
        return;
      }
      setAppliedCoupon(code);
      setCouponMessage(`Applied ${code}! Saved ${formatUsd(data.totals.discountUsd)}.`);
    } catch {
      const check = calculateOrderTotals(lines, code, coupons);
      if (check.couponError) {
        setCouponMessage(check.couponError);
      } else {
        setAppliedCoupon(code);
        setCouponMessage(`Applied ${code}!`);
      }
    }
  };

  const handleCheckout = async () => {
    if (lines.length === 0) return;
    if (!parentName.trim() || !parentEmail.trim()) {
      showToast("Please enter parent name and email for your invoice.");
      return;
    }
    if (!consentChecked) {
      showToast("Please confirm you are a parent or guardian before purchasing.");
      return;
    }

    setCheckingOut(true);
    try {
      if (paymentMethod === "stripe") {
        const res = await fetch("/api/checkout/stripe/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })),
            couponCode: appliedCoupon || undefined,
            customerEmail: parentEmail.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Unable to create Stripe session");

        if (data.mode === "stripe_live" && data.url) {
          window.location.href = data.url;
          return;
        }

        // Sandbox preview checkout when STRIPE_SECRET_KEY isn't configured yet
        const newOrderId = `ord-${Date.now()}`;
        const invoiceNumber = `ML-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        recordOrder({
          id: newOrderId,
          invoiceNumber,
          createdAt: new Date().toISOString(),
          parentName: parentName.trim(),
          parentEmail: parentEmail.trim(),
          items: lines.map((l) => ({
            productId: l.id,
            type: l.type,
            title: l.product.title,
            unitPriceUsd: l.unitPriceUsd,
            quantity: l.quantity,
          })),
          subtotalUsd: data.totals.subtotalUsd,
          discountUsd: data.totals.discountUsd,
          taxUsd: data.totals.taxUsd,
          totalUsd: data.totals.totalUsd,
          couponCode: appliedCoupon || undefined,
          razorpayOrderId: data.sessionId,
          razorpayPaymentId: `pi_MLSandbox_${Date.now()}`,
          paymentProvider: "stripe",
          status: "paid",
          mode: "sandbox_preview",
        });
        clearCart();
        showToast("Stripe sandbox order complete! Unlocked in My Library.");
        router.push(`/invoices/${newOrderId}`);
        return;
      }

      // Razorpay flow
      const orderRes = await fetch("/api/checkout/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })),
          couponCode: appliedCoupon || undefined,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error ?? "Unable to start Razorpay checkout");

      if (orderData.mode === "sandbox_preview") {
        const verifyRes = await fetch("/api/checkout/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: orderData.orderId,
            razorpay_payment_id: `pay_MLSandbox_${Date.now()}`,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyData.verified) throw new Error("Payment verification failed");

        const newOrderId = `ord-${Date.now()}`;
        const invoiceNumber = `ML-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        recordOrder({
          id: newOrderId,
          invoiceNumber,
          createdAt: new Date().toISOString(),
          parentName: parentName.trim(),
          parentEmail: parentEmail.trim(),
          items: lines.map((l) => ({
            productId: l.id,
            type: l.type,
            title: l.product.title,
            unitPriceUsd: l.unitPriceUsd,
            quantity: l.quantity,
          })),
          subtotalUsd: orderData.totals.subtotalUsd,
          discountUsd: orderData.totals.discountUsd,
          taxUsd: orderData.totals.taxUsd,
          totalUsd: orderData.totals.totalUsd,
          couponCode: appliedCoupon || undefined,
          razorpayOrderId: orderData.orderId,
          razorpayPaymentId: verifyData.paymentId,
          paymentProvider: "razorpay",
          status: "paid",
          mode: "sandbox_preview",
        });
        clearCart();
        showToast("Razorpay sandbox order complete! Unlocked in My Library.");
        router.push(`/invoices/${newOrderId}`);
        return;
      }

      // Live Razorpay Checkout SDK handler
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Could not load Razorpay Checkout."));
        document.body.appendChild(script);
      });

      const RazorpayCtor = (
        window as unknown as {
          Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
        }
      ).Razorpay;

      if (!RazorpayCtor) {
        throw new Error("Razorpay Checkout unavailable.");
      }

      const rzp = new RazorpayCtor({
        key: orderData.keyId,
        amount: orderData.amountCents,
        currency: orderData.currency ?? "USD",
        name: "Moonleaf Press",
        description: "Books & Courses for Children",
        order_id: orderData.orderId,
        prefill: { name: parentName.trim(), email: parentEmail.trim() },
        theme: { color: "#2B2A6B" },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/checkout/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          const verifyData = await verifyRes.json();
          if (!verifyData.verified) {
            showToast("Payment signature verification failed.");
            return;
          }
          const newOrderId = `ord-${Date.now()}`;
          recordOrder({
            id: newOrderId,
            invoiceNumber: `ML-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            createdAt: new Date().toISOString(),
            parentName: parentName.trim(),
            parentEmail: parentEmail.trim(),
            items: lines.map((l) => ({
              productId: l.id,
              type: l.type,
              title: l.product.title,
              unitPriceUsd: l.unitPriceUsd,
              quantity: l.quantity,
            })),
            subtotalUsd: orderData.totals.subtotalUsd,
            discountUsd: orderData.totals.discountUsd,
            taxUsd: orderData.totals.taxUsd,
            totalUsd: orderData.totals.totalUsd,
            couponCode: appliedCoupon || undefined,
            razorpayOrderId: resp.razorpay_order_id,
            razorpayPaymentId: resp.razorpay_payment_id,
            paymentProvider: "razorpay",
            status: "paid",
            mode: "razorpay_live",
          });
          clearCart();
          showToast("Payment verified! Unlocked in My Library.");
          router.push(`/invoices/${newOrderId}`);
        },
      });
      rzp.open();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#2B2A6B]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFE4A3] text-[#1F1E4F]">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t.cart.title}</h1>
            <p className="text-sm font-semibold text-[#2B2A6B]/70">{t.cart.subtitle}</p>
          </div>
        </div>

        {lines.length === 0 ? (
          <div className="clay-card mt-8 rounded-[2rem] p-12 text-center">
            <p className="font-display text-2xl font-extrabold">{t.cart.emptyTitle}</p>
            <p className="mt-2 text-sm font-semibold text-[#2B2A6B]/70">{t.cart.emptyBody}</p>
            <Link
              href="/shop"
              className="clay-button-gold mt-6 inline-block rounded-full px-6 py-3 text-sm font-extrabold"
            >
              {t.cart.visitShop}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Cart Items */}
            <div className="space-y-4 lg:col-span-7">
              {lines.map(({ product, quantity }) => (
                <article
                  key={product.id}
                  className="clay-card flex flex-col gap-4 rounded-[1.8rem] p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={product.coverImage}
                    alt={product.title}
                    className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#FF7A6B]">
                      {product.type === "book" ? "Book · $0 tax" : "Course · 8% est. tax"} · Ages{" "}
                      {product.ageGroup}
                    </p>
                    <h2 className="font-display text-xl font-extrabold">{product.title}</h2>
                    <p className="text-sm font-extrabold">{formatUsd(product.priceUsd)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, quantity - 1)}
                      aria-label="Decrease quantity"
                      className="clay-button-cream flex h-8 w-8 items-center justify-center rounded-full"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[24px] text-center text-sm font-extrabold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(product.id, quantity + 1)}
                      aria-label="Increase quantity"
                      className="clay-button-cream flex h-8 w-8 items-center justify-center rounded-full"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.title}`}
                      className="ml-2 flex h-8 w-8 items-center justify-center rounded-full text-[#2B2A6B]/60 hover:bg-[#FFD0C9] hover:text-[#2B2A6B]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}

              {/* Coupon Box */}
              <form onSubmit={handleApplyCoupon} className="clay-card rounded-[1.8rem] p-5">
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2B2A6B]/70">
                  <Tag className="h-3.5 w-3.5 text-[#FF7A6B]" aria-hidden="true" />
                  {t.cart.couponLabel}
                </label>
                <div className="mt-2.5 flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="STORY10, WELCOME15, MOONLEAF5"
                    className="flex-1 rounded-full border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2 text-sm font-bold uppercase"
                  />
                  <button
                    type="submit"
                    className="clay-button-indigo rounded-full px-5 py-2 text-xs font-extrabold"
                  >
                    {t.cart.apply}
                  </button>
                </div>
                {couponMessage && (
                  <p className="mt-2 text-xs font-bold text-[#2B2A6B]/80">{couponMessage}</p>
                )}
              </form>
            </div>

            {/* Summary & Parent Checkout */}
            <aside className="lg:col-span-5">
              <div className="clay-card rounded-[2rem] p-6 sm:p-7">
                <h2 className="font-display text-2xl font-extrabold">{t.cart.summaryTitle}</h2>
                <dl className="mt-4 space-y-2.5 text-sm font-bold">
                  <div className="flex justify-between">
                    <dt className="text-[#2B2A6B]/75">{t.cart.subtotal}</dt>
                    <dd>{formatUsd(totals.subtotalUsd)}</dd>
                  </div>
                  {totals.discountUsd > 0 && (
                    <div className="flex justify-between text-[#1B7A54]">
                      <dt>Coupon ({totals.appliedCoupon?.code})</dt>
                      <dd>- {formatUsd(totals.discountUsd)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-[#2B2A6B]/75">{t.cart.tax}</dt>
                    <dd>{formatUsd(totals.taxUsd)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[#2B2A6B]/12 pt-3 text-lg font-extrabold">
                    <dt>{t.cart.total}</dt>
                    <dd>{formatUsd(totals.totalUsd)}</dd>
                  </div>
                </dl>

                {/* Payment Method Picker: Stripe vs Razorpay */}
                <div className="mt-5 border-t border-[#2B2A6B]/10 pt-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#2B2A6B]/65">
                    {t.cart.paymentMethod}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("stripe")}
                      aria-pressed={paymentMethod === "stripe"}
                      className={`rounded-2xl border p-3 text-left transition ${
                        paymentMethod === "stripe"
                          ? "border-[#2B2A6B] bg-[#2B2A6B] text-[#FFF9EF]"
                          : "border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B]"
                      }`}
                    >
                      <CreditCard className="h-4 w-4 text-[#FFC857]" aria-hidden="true" />
                      <span className="mt-1.5 block text-xs font-extrabold">
                        {t.cart.stripeLabel}
                      </span>
                      <span className="block text-[10px] opacity-75">{t.cart.stripeHint}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("razorpay")}
                      aria-pressed={paymentMethod === "razorpay"}
                      className={`rounded-2xl border p-3 text-left transition ${
                        paymentMethod === "razorpay"
                          ? "border-[#2B2A6B] bg-[#2B2A6B] text-[#FFF9EF]"
                          : "border-[#2B2A6B]/15 bg-[#FFFDF8] text-[#2B2A6B]"
                      }`}
                    >
                      <Lock className="h-4 w-4 text-[#6EC6FF]" aria-hidden="true" />
                      <span className="mt-1.5 block text-xs font-extrabold">
                        {t.cart.razorpayLabel}
                      </span>
                      <span className="block text-[10px] opacity-75">{t.cart.razorpayHint}</span>
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-3 border-t border-[#2B2A6B]/10 pt-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#2B2A6B]/65">
                    {t.cart.billingHeading}
                  </p>
                  <input
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Parent full name"
                    className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                  />
                  <input
                    required
                    type="email"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="Parent email (invoice delivery)"
                    className="w-full rounded-2xl border border-[#2B2A6B]/15 bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold"
                  />
                  <label className="flex items-start gap-2.5 text-xs font-bold leading-snug text-[#2B2A6B]/80">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#2B2A6B]"
                    />
                    <span>
                      I confirm I am a parent or legal guardian and agree to the{" "}
                      <Link href="/parental-consent" className="underline">
                        Parental Consent
                      </Link>{" "}
                      and{" "}
                      <Link href="/terms" className="underline">
                        Terms
                      </Link>
                      .
                    </span>
                  </label>
                </div>

                <button
                  type="button"
                  disabled={checkingOut}
                  onClick={handleCheckout}
                  className="clay-button-gold mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-extrabold disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  {checkingOut
                    ? t.cart.verifying
                    : `Pay ${formatUsd(totals.totalUsd)} ${
                        paymentMethod === "stripe" ? t.cart.payWithStripe : t.cart.payWithRazorpay
                      }`}
                </button>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#2B2A6B]/60">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF7A6B]" aria-hidden="true" />
                  {t.cart.serverVerified}
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
