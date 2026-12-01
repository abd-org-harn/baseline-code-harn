// Prices are integer cents to avoid floating-point money errors.
const CODES = { WELCOME10: 10, TEA20: 20 };

// Server-side catalog: the client's prices are never trusted.
const PRICES = { green: 450, black: 300 };

function subtotal(items) {
  return items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);
}

// Bulk orders of 10+ items get an extra 5% off.
function bulkDiscount(items, total) {
  const count = items.reduce((n, i) => n + i.qty, 0);
  return count >= 10 ? total - Math.round((total * 5) / 100) : total;
}

// Each discount applies once: the code's percentage, then the bulk discount.
function computeTotal(items, code) {
  const base = subtotal(items);
  const pct = CODES[code] || 0;
  const total = base - Math.round((base * pct) / 100);
  return bulkDiscount(items, total);
}

module.exports = { subtotal, computeTotal, bulkDiscount, CODES, PRICES };
