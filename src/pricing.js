// Prices are integer cents to avoid floating-point money errors.
const CODES = { WELCOME10: 10, TEA20: 20 };

function subtotal(items) {
  return items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);
}

function computeTotal(items, code) {
  const base = subtotal(items);
  const pct = CODES[code] || 0;
  return base - Math.round((base * pct) / 100);
}

module.exports = { subtotal, computeTotal, CODES };
