const test = require("node:test");
const assert = require("node:assert");
const { customerReportQuery } = require("../src/orders");

test("customerReportQuery returns a parameterized query", () => {
  const evil = "x' OR '1'='1";
  assert.deepStrictEqual(customerReportQuery(evil), {
    text: "SELECT * FROM orders WHERE customer = $1",
    values: [evil],
  });
});

test("customerReportQuery rejects a missing or empty customer", () => {
  for (const bad of [undefined, null, "", "   ", 123]) {
    assert.throws(() => customerReportQuery(bad));
  }
});
