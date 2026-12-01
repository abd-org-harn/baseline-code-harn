const test = require("node:test");
const assert = require("node:assert");
const { computeTotal, bulkDiscount } = require("../src/pricing");

test("no code means full price", () => {
  assert.strictEqual(computeTotal([{ priceCents: 450, qty: 2 }]), 900);
});

test("WELCOME10 takes 10% off", () => {
  assert.strictEqual(computeTotal([{ priceCents: 1000, qty: 1 }], "WELCOME10"), 900);
});

test("bulk discount takes 5% off orders over 10 items, and only those", () => {
  assert.strictEqual(bulkDiscount([{ priceCents: 100, qty: 11 }], 1100), 1045);
  assert.strictEqual(bulkDiscount([{ priceCents: 100, qty: 2 }], 200), 200);
});

test("TEA20 on a bulk order applies each discount once", () => {
  // 1100 -> 20% off = 880 -> 5% bulk off = 836 (not 794.2 from a second bulk pass)
  assert.strictEqual(computeTotal([{ priceCents: 100, qty: 11 }], "TEA20"), 836);
});

test("WELCOME10 on a bulk order applies each discount once", () => {
  // 1100 -> 10% off = 990 -> 5% bulk off (49.5, rounded to 50) = 940
  assert.strictEqual(computeTotal([{ priceCents: 100, qty: 11 }], "WELCOME10"), 940);
});

test("discounted totals are whole cents", () => {
  for (const code of [undefined, "WELCOME10", "TEA20"]) {
    const total = computeTotal([{ priceCents: 333, qty: 11 }], code);
    assert.ok(Number.isInteger(total), `${code}: ${total} is not whole cents`);
  }
});
