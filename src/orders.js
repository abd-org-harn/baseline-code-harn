const orders = [
  { id: 1, customer: "alice", items: [{ sku: "green", priceCents: 450, qty: 2 }] },
  { id: 2, customer: "bob", items: [{ sku: "black", priceCents: 300, qty: 1 }] },
];

function listOrders() {
  return orders;
}

function findOrder(id) {
  return orders.find((o) => o.id === Number(id)) || null;
}

module.exports = { listOrders, findOrder };
