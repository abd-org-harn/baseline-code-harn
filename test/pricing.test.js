const test = require("node:test");
const assert = require("node:assert");
const { computeTotal } = require("../src/pricing");

test("no code means full price", () => {
  assert.strictEqual(computeTotal([{ priceCents: 450, qty: 2 }]), 900);
});

test("WELCOME10 takes 10% off", () => {
  assert.strictEqual(computeTotal([{ priceCents: 1000, qty: 1 }], "WELCOME10"), 900);
});
