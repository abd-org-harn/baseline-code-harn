# Tea Shop API

A small fake order service, used only to evaluate developer tools. No real data,
no real customers, no secrets. Plain Node 20+, no dependencies.

## Commands

- `npm test` runs the tests (`node --test`).
- `npm start` serves the API on http://localhost:3000.

## Layout

- `src/pricing.js`: subtotals and discount codes.
- `src/orders.js`: the in-memory order store.
- `src/server.js`: the HTTP routes.
- `test/`: tests, one file per source file.

## Rules

1. **Money is integer cents everywhere.** Never store or return a fractional
   amount. Round once, where a percentage is applied.
2. **Each discount applies once per order.**
3. **Never build a query by joining strings.** Use parameters.
4. **Never trust the client's prices.** Validate every request body, and look up
   prices on the server.
5. **Bad input gets a 400, never a crash.** Guard every parse.
6. **Every new function or route ships with a test** in `test/`.
7. **No new dependencies** without asking first.
