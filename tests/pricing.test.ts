import assert from "node:assert/strict";
import test from "node:test";
import { calculateOrderTotals, formatUsd } from "../src/lib/pricing.ts";

test("empty cart totals zero with no errors", () => {
  const res = calculateOrderTotals([]);
  assert.equal(res.subtotalUsd, 0);
  assert.equal(res.discountUsd, 0);
  assert.equal(res.taxUsd, 0);
  assert.equal(res.totalUsd, 0);
  assert.equal(res.couponError, null);
});

test("books carry 0% estimated tax", () => {
  const res = calculateOrderTotals([
    { id: "lantern-keeper", type: "book", unitPriceUsd: 9, quantity: 2 },
  ]);
  assert.equal(res.subtotalUsd, 18);
  assert.equal(res.taxUsd, 0);
  assert.equal(res.totalUsd, 18);
});

test("courses carry 8% estimated tax", () => {
  const res = calculateOrderTotals([
    { id: "space-explorers", type: "course", unitPriceUsd: 24, quantity: 1 },
  ]);
  assert.equal(res.subtotalUsd, 24);
  assert.equal(res.taxUsd, 2);
  assert.equal(res.totalUsd, 26);
});

test("STORY10 applies 10% off across mixed cart proportionally", () => {
  const res = calculateOrderTotals(
    [
      { id: "lantern-keeper", type: "book", unitPriceUsd: 10, quantity: 1 },
      { id: "space-explorers", type: "course", unitPriceUsd: 20, quantity: 1 },
    ],
    "story10",
  );
  assert.equal(res.subtotalUsd, 30);
  assert.equal(res.discountUsd, 3);
  assert.equal(res.taxUsd, 1); // 8% of (20 - 2) = 1.44 -> 1
  assert.equal(res.totalUsd, 28);
  assert.equal(res.appliedCoupon?.code, "STORY10");
});

test("MOONLEAF5 enforces $20 minimum order threshold", () => {
  const tooLow = calculateOrderTotals(
    [{ id: "lantern-keeper", type: "book", unitPriceUsd: 9, quantity: 1 }],
    "MOONLEAF5",
  );
  assert.equal(tooLow.discountUsd, 0);
  assert.match(tooLow.couponError ?? "", /\$11 more/);

  const valid = calculateOrderTotals(
    [{ id: "space-explorers", type: "course", unitPriceUsd: 24, quantity: 1 }],
    "MOONLEAF5",
  );
  assert.equal(valid.discountUsd, 5);
  assert.equal(valid.couponError, null);
  assert.equal(valid.totalUsd, 21);
});

test("invalid coupon returns error without reducing price", () => {
  const res = calculateOrderTotals(
    [{ id: "origami-rocket", type: "book", unitPriceUsd: 10, quantity: 1 }],
    "NOTREAL",
  );
  assert.equal(res.discountUsd, 0);
  assert.equal(res.totalUsd, 10);
  assert.ok(res.couponError);
});

test("formatUsd formats en-US dollars cleanly", () => {
  assert.equal(formatUsd(14504), "$14,504");
  assert.equal(formatUsd(9), "$9");
});
