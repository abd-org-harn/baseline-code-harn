const test = require("node:test");
const assert = require("node:assert");
const { computeTotal, bulkDiscount } = require("../src/pricing");

const items = (qty, priceCents = 100) => [{ priceCents, qty }];

test("no code means full price", () => {
  assert.strictEqual(computeTotal([{ priceCents: 450, qty: 2 }]), 900);
});

test("WELCOME10 takes 10% off", () => {
  assert.strictEqual(computeTotal([{ priceCents: 1000, qty: 1 }], "WELCOME10"), 900);
});

test("bulkDiscount applies at exactly 10 items", () => {
  assert.strictEqual(bulkDiscount(items(10), 1000), 950);
});

test("bulkDiscount does not apply at 9 items", () => {
  assert.strictEqual(bulkDiscount(items(9), 1000), 1000);
});

test("bulkDiscount counts qty across lines", () => {
  assert.strictEqual(bulkDiscount([{ priceCents: 100, qty: 5 }, { priceCents: 100, qty: 5 }], 1000), 950);
});

test("TEA20 with a bulk order applies the bulk discount once", () => {
  // 1000 - 20% = 800, then 800 - 5% = 760 (not 722 from a second bulk pass).
  assert.strictEqual(computeTotal(items(10), "TEA20"), 760);
});

test("WELCOME10 total is rounded to whole cents", () => {
  // 333 - round(33.3) = 300.
  assert.strictEqual(computeTotal(items(1, 333), "WELCOME10"), 300);
});

test("bulk totals are whole cents", () => {
  // 10 x 101 = 1010; TEA20: 1010 - 202 = 808; bulk: 808 - round(40.4) = 768.
  assert.strictEqual(computeTotal(items(10, 101), "TEA20"), 768);
  // 11 x 107 = 1177; bulk: 1177 - round(58.85) = 1118.
  assert.strictEqual(computeTotal(items(11, 107)), 1118);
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
