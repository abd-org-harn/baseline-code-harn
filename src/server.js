const http = require("node:http");
const { listOrders, findOrder, addOrder, customerReportQuery } = require("./orders");
const { computeTotal, PRICES } = require("./pricing");

const MAX_BODY_BYTES = 1e6;

function send(res, status, payload) {
  res.statusCode = status;
  res.end(JSON.stringify(payload));
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Returns the item with its price looked up on the server, or null if invalid.
function parseItem(item) {
  if (!isPlainObject(item) || typeof item.sku !== "string") return null;
  if (!Object.hasOwn(PRICES, item.sku)) return null;
  if (!Number.isInteger(item.qty) || item.qty <= 0) return null;
  return { sku: item.sku, priceCents: PRICES[item.sku], qty: item.qty };
}

// Validates a raw request body; returns a clean order or null.
function parseOrder(body) {
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return null;
  }
  if (!isPlainObject(data) || !Array.isArray(data.items) || data.items.length === 0) return null;
  if (data.code !== undefined && typeof data.code !== "string") return null;
  if (data.customer !== undefined && typeof data.customer !== "string") return null;
  const items = data.items.map(parseItem);
  if (items.includes(null)) return null;
  return { customer: data.customer, code: data.code, items };
}

function createOrder(req, res) {
  const chunks = [];
  let size = 0;
  let tooLarge = false;
  req.on("data", (c) => {
    if (tooLarge) return;
    size += c.length;
    if (size > MAX_BODY_BYTES) {
      tooLarge = true;
      send(res, 413, { error: "request body too large" });
      return;
    }
    chunks.push(c);
  });
  req.on("end", () => {
    if (tooLarge) return;
    const order = parseOrder(Buffer.concat(chunks).toString("utf8"));
    if (!order) return send(res, 400, { error: "invalid order" });
    const saved = addOrder(order);
    send(res, 200, { ...saved, totalCents: computeTotal(saved.items, saved.code) });
  });
}

function report(res, customer) {
  try {
    return send(res, 200, { query: customerReportQuery(customer) });
  } catch {
    return send(res, 400, { error: "customer is required" });
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  res.setHeader("content-type", "application/json");
  if (req.method === "POST" && url.pathname === "/orders") return createOrder(req, res);
  if (url.pathname === "/report") return report(res, url.searchParams.get("customer"));
  if (url.pathname === "/orders") return res.end(JSON.stringify(listOrders()));
  if (url.pathname.startsWith("/orders/")) {
    const order = findOrder(url.pathname.split("/")[2]);
    if (!order) { res.statusCode = 404; return res.end("{}"); }
    return res.end(JSON.stringify({ ...order, totalCents: computeTotal(order.items) }));
  }
  res.statusCode = 404;
  res.end("{}");
});

if (require.main === module) server.listen(3000);
module.exports = server;
