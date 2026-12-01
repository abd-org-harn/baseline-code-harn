const http = require("node:http");
const { listOrders, findOrder, addOrder, customerReportQuery } = require("./orders");
const { computeTotal } = require("./pricing");

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  res.setHeader("content-type", "application/json");
  if (req.method === "POST" && url.pathname === "/orders") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const order = addOrder(JSON.parse(body));
      res.end(JSON.stringify({ ...order, totalCents: computeTotal(order.items, order.code) }));
    });
    return;
  }
  if (url.pathname === "/report") {
    return res.end(JSON.stringify({ query: customerReportQuery(url.searchParams.get("customer")) }));
  }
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
