'use strict';

// Acme Shop: a tiny, dependency-free demo app for CodeRabbit Verify.
const http = require('http');
const crypto = require('crypto');
const { PRODUCTS, findCoupon, calculateTotals } = require('./lib/pricing');
const { simulateCharge } = require('./lib/payments');
const views = require('./lib/views');

const PORT = Number(process.env.PORT || 3000);
const TEST_USER = {
  email: process.env.TEST_USER_EMAIL || 'demo@acme.test',
  password: process.env.TEST_USER_PASSWORD || 'demo-pass-123',
};

const sessions = new Map(); // sid -> { user, cart }
const orders = new Map(); // id -> order

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      const type = req.headers['content-type'] || '';
      if (type.includes('application/json')) {
        try { return resolve(JSON.parse(raw || '{}')); } catch { return resolve({}); }
      }
      resolve(Object.fromEntries(new URLSearchParams(raw)));
    });
  });
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
  res.end(body);
}
const json = (res, status, obj) => send(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json' });
const redirect = (res, to, headers = {}) => send(res, 302, '', { Location: to, ...headers });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;
  const sid = parseCookies(req).sid;
  const session = sid && sessions.get(sid);

  if (path === '/healthz') return json(res, 200, { ok: true });

  if (path === '/login') {
    if (req.method === 'POST') {
      const { email, password } = await readBody(req);
      if (email === TEST_USER.email && password === TEST_USER.password) {
        const id = crypto.randomUUID();
        sessions.set(id, { user: { email }, cart: [] });
        return redirect(res, '/cart', { 'Set-Cookie': `sid=${id}; HttpOnly; Path=/; SameSite=Lax` });
      }
      return send(res, 401, views.loginPage('Invalid email or password.'));
    }
    return send(res, 200, views.loginPage());
  }

  if (path === '/logout') {
    if (sid) sessions.delete(sid);
    return redirect(res, '/login', { 'Set-Cookie': 'sid=; Path=/; Max-Age=0' });
  }

  if (path === '/') return redirect(res, session ? '/cart' : '/login');

  // Everything below needs a signed-in user.
  if (!session) {
    if (path.startsWith('/api/')) return json(res, 401, { error: 'unauthenticated' });
    return redirect(res, '/login');
  }

  if (path === '/cart' && req.method === 'GET') {
    return send(res, 200, views.cartPage(session.user, calculateTotals(session.cart)));
  }
  if (path === '/cart/add' && req.method === 'POST') {
    const { productId } = await readBody(req);
    if (PRODUCTS[productId]) {
      const existing = session.cart.find((i) => i.id === productId);
      if (existing) existing.qty += 1; else session.cart.push({ id: productId, qty: 1 });
    }
    return redirect(res, '/cart');
  }
  if (path === '/cart/clear' && req.method === 'POST') {
    session.cart = [];
    return redirect(res, '/cart');
  }

  if (path === '/api/coupon' && req.method === 'POST') {
    const { code } = await readBody(req);
    if (!findCoupon(code)) return json(res, 200, { valid: false });
    session.coupon = String(code).trim().toUpperCase();
    const totals = calculateTotals(session.cart, session.coupon);
    return json(res, 200, { valid: true, code: String(code).trim().toUpperCase(), discountCents: totals.discountCents, totalCents: totals.totalCents });
  }

  if (path === '/checkout' && req.method === 'GET') {
    if (!session.cart.length) return redirect(res, '/cart');
    return send(res, 200, views.checkoutPage(session.user, calculateTotals(session.cart, session.coupon)));
  }

  if (path === '/checkout/place' && req.method === 'POST') {
    if (!session.cart.length) return redirect(res, '/cart');
    const coupon = session.coupon;
    const totals = calculateTotals(session.cart, coupon);
    const order = {
      id: `ord_${crypto.randomBytes(4).toString('hex')}`,
      user: session.user.email,
      ...totals,
      couponCode: findCoupon(coupon) ? String(coupon).trim().toUpperCase() : null,
    };
    order.charge = simulateCharge(order);
    orders.set(order.id, order);
    session.lastOrderId = order.id;
    session.cart = [];
    session.coupon = null;
    return redirect(res, `/checkout/confirmation?id=${order.id}`);
  }

  if (path === '/checkout/confirmation' && req.method === 'GET') {
    const order = orders.get(url.searchParams.get('id'));
    if (!order || order.user !== session.user.email) return redirect(res, '/cart');
    return send(res, 200, views.confirmationPage(session.user, order));
  }

  // Lets a tester (or the journey simulator) read back what was really charged.
  if (path === '/api/orders/latest' && req.method === 'GET') {
    const order = orders.get(session.lastOrderId);
    if (!order) return json(res, 404, { error: 'no orders yet' });
    return json(res, 200, {
      id: order.id,
      subtotalCents: order.subtotalCents,
      discountCents: order.discountCents,
      totalCents: order.totalCents,
      chargeCents: order.charge.amountCents,
      couponCode: order.couponCode,
    });
  }

  return send(res, 404, views.loginPage('Not found.'));
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Acme Shop listening on http://localhost:${PORT}`));
}

module.exports = { server };
