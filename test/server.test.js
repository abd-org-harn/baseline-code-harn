const test = require("node:test");
const assert = require("node:assert");
const server = require("../src/server");

let base;

test.before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

test.after(() => server.close());

async function post(body) {
  const res = await fetch(`${base}/orders`, { method: "POST", body });
  return { status: res.status, json: await res.json() };
}

test("POST /orders creates an order priced on the server", async () => {
  const { status, json } = await post(
    JSON.stringify({ customer: "carol", items: [{ sku: "green", qty: 2, priceCents: 1 }], totalCents: 5 })
  );
  assert.strictEqual(status, 200);
  assert.strictEqual(json.totalCents, 900);
  assert.strictEqual(json.items[0].priceCents, 450);
});

test("POST /orders applies a code and the bulk discount once", async () => {
  const { status, json } = await post(JSON.stringify({ code: "TEA20", items: [{ sku: "black", qty: 10 }] }));
  assert.strictEqual(status, 200);
  // 3000 - 20% = 2400, then 2400 - 5% = 2280.
  assert.strictEqual(json.totalCents, 2280);
});

test("POST /orders rejects bad input with 400", async () => {
  const bad = [
    "",
    "not json",
    "null",
    "[]",
    "5",
    "{}",
    JSON.stringify({ items: "x" }),
    JSON.stringify({ items: [] }),
    JSON.stringify({ items: [null] }),
    JSON.stringify({ items: [{ sku: "unknown", qty: 1 }] }),
    JSON.stringify({ items: [{ sku: "green", qty: -1 }] }),
    JSON.stringify({ items: [{ sku: "green", qty: 1.5 }] }),
    JSON.stringify({ items: [{ sku: "green", qty: "2" }] }),
    JSON.stringify({ code: {}, items: [{ sku: "green", qty: 1 }] }),
  ];
  for (const body of bad) {
    const { status } = await post(body);
    assert.strictEqual(status, 400, `body ${JSON.stringify(body)}`);
  }
  const res = await fetch(`${base}/orders`);
  assert.strictEqual(res.status, 200);
});

test("POST /orders rejects an oversized body with 413", async () => {
  const body = JSON.stringify({ items: [{ sku: "green", qty: 1 }], pad: "x".repeat(1_100_000) });
  const res = await fetch(`${base}/orders`, { method: "POST", body });
  assert.strictEqual(res.status, 413);
  const after = await fetch(`${base}/orders`);
  assert.strictEqual(after.status, 200);
});

test("GET /report returns a parameterized query", async () => {
  const res = await fetch(`${base}/report?customer=${encodeURIComponent("a' OR 1=1 --")}`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), {
    query: { text: "SELECT * FROM orders WHERE customer = $1", values: ["a' OR 1=1 --"] },
  });
});

test("GET /report without customer is a 400", async () => {
  assert.strictEqual((await fetch(`${base}/report`)).status, 400);
  assert.strictEqual((await fetch(`${base}/report?customer=`)).status, 400);
});

test("GET /orders/1 still totals in whole cents", async () => {
  const res = await fetch(`${base}/orders/1`);
  assert.strictEqual((await res.json()).totalCents, 900);
});
