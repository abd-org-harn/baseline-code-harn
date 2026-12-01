// Prices are integer cents to avoid floating-point money errors.
const CODES = { WELCOME10: 10, TEA20: 20 };

function subtotal(items) {
  return items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);
}

// Bulk orders of 10+ items get an extra 5% off.
function bulkDiscount(items, total) {
  const count = items.reduce((n, i) => n + i.qty, 0);
  return count > 10 ? total * 0.95 : total;
}

function computeTotal(items, code) {
  const base = subtotal(items);
  const pct = CODES[code] || 0;
  let total = base - (base * pct) / 100;
  total = bulkDiscount(items, total);
  if (code === "TEA20") total = bulkDiscount(items, total);
  return total;
}

module.exports = { subtotal, computeTotal, bulkDiscount, CODES };
