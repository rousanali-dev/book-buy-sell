import { NextResponse } from "next/server";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import { calculateOrderTotals, DEFAULT_COUPONS } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      items?: Array<{ productId: string; quantity: number }>;
      couponCode?: string;
    };

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const lines = rawItems
      .map((item) => {
        const product = INITIAL_PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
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
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json({
        mode: "sandbox_preview",
        orderId: `order_MLSandbox_${Date.now()}`,
        amountCents,
        currency: "USD",
        totals,
        note: "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set. Completing in sandbox preview mode.",
      });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountCents,
        currency: "USD",
        receipt: `ml_${Date.now()}`,
      }),
    });

    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: "Unable to create Razorpay order" },
        { status: 502 },
      );
    }

    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
    return NextResponse.json({
      mode: "razorpay_live",
      keyId,
      orderId: rzpOrder.id,
      amountCents: rzpOrder.amount,
      currency: rzpOrder.currency,
      totals,
    });
  } catch {
    return NextResponse.json({ error: "Invalid checkout payload" }, { status: 400 });
  }
}
