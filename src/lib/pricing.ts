export interface CouponRule {
  code: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrderUsd: number;
  active: boolean;
  label: string;
}

export const DEFAULT_COUPONS: CouponRule[] = [
  {
    code: "STORY10",
    discountType: "percent",
    discountValue: 10,
    minOrderUsd: 0,
    active: true,
    label: "10% off any order",
  },
  {
    code: "WELCOME15",
    discountType: "percent",
    discountValue: 15,
    minOrderUsd: 0,
    active: true,
    label: "15% off first parent order",
  },
  {
    code: "MOONLEAF5",
    discountType: "flat",
    discountValue: 5,
    minOrderUsd: 20,
    active: true,
    label: "$5 off orders above $20",
  },
];

export interface PricingLine {
  id: string;
  type: "book" | "course";
  unitPriceUsd: number;
  quantity: number;
}

export interface OrderTotals {
  subtotalUsd: number;
  discountUsd: number;
  taxUsd: number;
  totalUsd: number;
  appliedCoupon: CouponRule | null;
  couponError: string | null;
}

export function calculateOrderTotals(
  lines: PricingLine[],
  couponCode?: string | null,
  coupons: CouponRule[] = DEFAULT_COUPONS,
): OrderTotals {
  const subtotalUsd = lines.reduce(
    (sum, item) => sum + Math.max(0, Math.round(item.unitPriceUsd)) * Math.max(1, item.quantity),
    0,
  );

  let appliedCoupon: CouponRule | null = null;
  let couponError: string | null = null;
  let discountUsd = 0;

  const cleanCode = couponCode?.trim().toUpperCase();
  if (cleanCode) {
    const rule = coupons.find((c) => c.code.toUpperCase() === cleanCode && c.active);
    if (!rule) {
      couponError = "That coupon code isn't active right now.";
    } else if (subtotalUsd < rule.minOrderUsd) {
      couponError = `Add $${rule.minOrderUsd - subtotalUsd} more to use ${rule.code}.`;
    } else {
      appliedCoupon = rule;
      discountUsd =
        rule.discountType === "percent"
          ? Math.round((subtotalUsd * rule.discountValue) / 100)
          : rule.discountValue;
      discountUsd = Math.min(discountUsd, subtotalUsd);
    }
  }

  // Printed books carry 0% estimated tax here; digital courses include 8% estimated tax.
  const courseSubtotal = lines
    .filter((l) => l.type === "course")
    .reduce((sum, l) => sum + l.unitPriceUsd * l.quantity, 0);
  const courseShare = subtotalUsd > 0 ? courseSubtotal / subtotalUsd : 0;
  const discountedCourseBase = Math.max(0, Math.round(courseSubtotal - discountUsd * courseShare));
  const taxUsd = Math.round(discountedCourseBase * 0.08);

  const totalUsd = Math.max(0, subtotalUsd - discountUsd + taxUsd);

  return {
    subtotalUsd,
    discountUsd,
    taxUsd,
    totalUsd,
    appliedCoupon,
    couponError,
  };
}

export function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}
