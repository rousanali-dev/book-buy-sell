import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface StripeCheckoutSession {
  id: string;
  payment_intent?: string;
  amount_total?: number;
  amount_subtotal?: number;
  customer_email?: string;
  metadata?: {
    coupon_code?: string;
    product_ids?: string;
    user_id?: string;
  };
}

/**
 * Stripe webhook endpoint verifying Stripe-Signature HMAC-SHA256 before handling events.
 * On `checkout.session.completed`, idempotently persists the paid order and order_items
 * in Supabase Postgres when SUPABASE_SERVICE_ROLE_KEY is configured.
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sigHeader = request.headers.get("stripe-signature");

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET not configured" },
      { status: 503 },
    );
  }
  if (!sigHeader) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const rawBody = await request.text();
  const parts = sigHeader.split(",").reduce<Record<string, string>>((acc, kv) => {
    const [k, v] = kv.split("=");
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});

  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) {
    return NextResponse.json({ error: "Malformed stripe-signature header" }, { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");

  const providedBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  const valid =
    providedBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(providedBuf, expectedBuf);

  if (!valid) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  let event: { type?: string; id?: string; data?: { object?: StripeCheckoutSession } } = {};
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  let persisted = false;
  if (event.type === "checkout.session.completed" && event.data?.object?.id) {
    const session = event.data.object;
    const supabaseAdmin = createSupabaseAdminClient();

    if (supabaseAdmin && session.metadata?.user_id) {
      const totalUsd = Math.round((session.amount_total ?? 0) / 100);
      const subtotalUsd = Math.round((session.amount_subtotal ?? session.amount_total ?? 0) / 100);
      const discountUsd = Math.max(0, subtotalUsd - totalUsd);
      const invoiceNumber = `ML-${new Date().getFullYear()}-${session.id.slice(-6).toUpperCase()}`;

      const { data: orderRow, error: orderErr } = await supabaseAdmin
        .from("orders")
        .upsert(
          {
            invoice_number: invoiceNumber,
            user_id: session.metadata.user_id,
            subtotal_usd: subtotalUsd,
            discount_usd: discountUsd,
            tax_usd: 0,
            total_usd: totalUsd,
            coupon_code: session.metadata.coupon_code ?? null,
            razorpay_order_id: session.id,
            razorpay_payment_id: session.payment_intent ?? session.id,
            status: "paid",
          },
          { onConflict: "razorpay_order_id" },
        )
        .select("id")
        .maybeSingle();

      if (!orderErr && orderRow?.id && session.metadata.product_ids) {
        const ids = session.metadata.product_ids
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const items = ids
          .map((id) => INITIAL_PRODUCTS.find((p) => p.id === id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
          .map((p) => ({
            order_id: orderRow.id,
            product_id: p.id,
            title: p.title,
            unit_price_usd: p.priceUsd,
            quantity: 1,
          }));

        if (items.length > 0) {
          await supabaseAdmin.from("order_items").insert(items);
        }
        persisted = true;
      }
    }
  }

  return NextResponse.json({ received: true, type: event.type, id: event.id, persisted });
}
