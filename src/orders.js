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

// Builds the parameterized query the reporting database will run.
function customerReportQuery(customer) {
  if (typeof customer !== "string" || customer.trim() === "") {
    throw new Error("customer must be a non-empty string");
  }
  return { text: "SELECT * FROM orders WHERE customer = $1", values: [customer] };
}

function addOrder(order) {
  order.id = orders.length + 1;
  orders.push(order);
  return order;
}

module.exports = { listOrders, findOrder, customerReportQuery, addOrder };
