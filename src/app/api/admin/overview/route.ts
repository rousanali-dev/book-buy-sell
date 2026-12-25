import { NextResponse } from "next/server";
import { requireOwnerAdmin } from "@/lib/auth/admin-guard";
import { ADMIN_SALES_SERIES, INITIAL_ORDERS, INITIAL_PRODUCTS, INITIAL_REVIEWS } from "@/lib/catalog";

export async function GET() {
  const guard = await requireOwnerAdmin();

  if (!guard.allowed) {
    return NextResponse.json(
      {
        error: "Owner admin access with verified 2FA (AAL2) is required.",
        reason: guard.reason,
      },
      { status: guard.reason === "unauthenticated" ? 401 : 403 },
    );
  }

  return NextResponse.json({
    adminEmail: guard.email,
    metrics: {
      productsCount: INITIAL_PRODUCTS.length,
      ordersCount: INITIAL_ORDERS.length,
      pendingReviewsCount: INITIAL_REVIEWS.filter((r) => !r.approved).length,
      revenueUsd: INITIAL_ORDERS.reduce((sum, o) => sum + o.totalUsd, 0),
    },
    salesSeries: ADMIN_SALES_SERIES,
  });
}
