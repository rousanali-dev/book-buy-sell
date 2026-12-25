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

    const totals = calculateOrderTotals(lines, body.couponCode, DEFAULT_COUPONS);
    if (totals.couponError) {
      return NextResponse.json({ valid: false, error: totals.couponError, totals }, { status: 400 });
    }

    return NextResponse.json({ valid: true, totals });
  } catch {
    return NextResponse.json({ valid: false, error: "Invalid request" }, { status: 400 });
  }
}
