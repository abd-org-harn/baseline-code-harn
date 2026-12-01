const http = require("node:http");
const { listOrders, findOrder } = require("./orders");
const { computeTotal } = require("./pricing");

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  res.setHeader("content-type", "application/json");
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
