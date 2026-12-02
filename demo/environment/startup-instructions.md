Acme Shop is a single Node process (no database). It listens on http://localhost:3000.
Start it with `node server.js`. State is in memory, so a restart resets carts and orders.
Run unit tests with `npm test`. Health check: GET /healthz.
