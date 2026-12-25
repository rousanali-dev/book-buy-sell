import { NextResponse } from "next/server";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import { calculateOrderTotals, DEFAULT_COUPONS } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      items?: Array<{ productId: string; quantity: number }>;
      couponCode?: string;
      customerEmail?: string;
    };

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const lines = rawItems
      .map((item) => {
        const product = INITIAL_PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          product,
          id: product.id,
          type: product.type,
          unitPriceUsd: product.priceUsd,
          quantity: Math.max(1, Math.min(20, Number(item.quantity) || 1)),
        };
      })
      .filter((l): l is NonNullable<typeof l> => l !== null);

    if (lines.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Recompute totals strictly on the server (never trust client-supplied prices).
    const totals = calculateOrderTotals(lines, body.couponCode, DEFAULT_COUPONS);
    const amountCents = totals.totalUsd * 100;
    const stripeSecret = process.env.STRIPE_SECRET_KEY;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    if (!stripeSecret) {
      return NextResponse.json({
        mode: "sandbox_preview",
        sessionId: `cs_MLSandbox_${Date.now()}`,
        amountCents,
        currency: "USD",
        totals,
        note: "STRIPE_SECRET_KEY is not set. Completing in sandbox preview mode.",
      });
    }

    // Create Stripe Checkout Session via official REST API (no extra SDK bloat)
    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append("success_url", `${siteUrl}/library?checkout=stripe_success&session_id={CHECKOUT_SESSION_ID}`);
    params.append("cancel_url", `${siteUrl}/cart?checkout=cancelled`);
    if (body.customerEmail) {
      params.append("customer_email", body.customerEmail);
    }

    // Single authoritative line item reflecting server-verified coupon & estimated tax
    params.append("line_items[0][quantity]", "1");
    params.append("line_items[0][price_data][currency]", "usd");
    params.append("line_items[0][price_data][unit_amount]", String(amountCents));
    params.append("line_items[0][price_data][product_data][name]", "Moonleaf Family Order");
    params.append(
      "line_items[0][price_data][product_data][description]",
      lines.map((l) => `${l.quantity}× ${l.product.title}`).join(", ").slice(0, 450),
    );
    if (totals.appliedCoupon) {
      params.append("metadata[coupon_code]", totals.appliedCoupon.code);
    }
    params.append("metadata[product_ids]", lines.map((l) => l.id).join(","));

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeSecret}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const stripeData = (await stripeRes.json()) as {
      id?: string;
      url?: string;
      error?: { message?: string };
    };

    if (!stripeRes.ok || !stripeData.id) {
      return NextResponse.json(
        { error: stripeData.error?.message ?? "Unable to create Stripe Checkout Session" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      mode: "stripe_live",
      sessionId: stripeData.id,
      url: stripeData.url,
      amountCents,
      currency: "USD",
      totals,
    });
  } catch {
    return NextResponse.json({ error: "Invalid Stripe checkout request" }, { status: 400 });
  }
}
