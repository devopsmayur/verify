#!/usr/bin/env node
'use strict';

/**
 * Local stand-in for what CodeRabbit Verify does in its sandbox, so you can
 * rehearse the demo and confirm which branch has bugs *before* you open a PR.
 * Verify itself drives a real browser; this walks the same journey over HTTP.
 *
 *   node scripts/simulate-journey.js [baseUrl]    (default http://localhost:3000)
 *
 * Exit code 0 = journey passed, 1 = bugs found.
 */

const BASE = process.argv[2] || process.env.BASE_URL || 'http://localhost:3000';
const EMAIL = process.env.TEST_USER_EMAIL || 'demo@acme.test';
const PASSWORD = process.env.TEST_USER_PASSWORD || 'demo-pass-123';

let cookie = '';
async function call(path, { method = 'GET', body, json } = {}) {
  const headers = { Cookie: cookie };
  let payload;
  if (json) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(json); }
  else if (body) { headers['Content-Type'] = 'application/x-www-form-urlencoded'; payload = new URLSearchParams(body).toString(); }
  const res = await fetch(BASE + path, { method, headers, body: payload, redirect: 'manual' });
  const set = res.headers.get('set-cookie');
  if (set) cookie = set.split(';')[0];
  return res;
}

const findings = [];
const bug = (title, expected, actual) => findings.push({ title, expected, actual });
const text = async (path) => (await call(path)).text();
const money = (html, id) => {
  const m = html.match(new RegExp(`id="${id}"[^>]*>([^<]*)<`));
  return m ? m[1].replace(/[^0-9.]/g, '') : null;
};

(async () => {
  console.log(`Journey: Checkout with a coupon  →  ${BASE}\n`);

  let r = await call('/login', { method: 'POST', body: { email: EMAIL, password: PASSWORD } });
  console.log(`1. Log in as ${EMAIL}: ${r.status === 302 ? 'ok' : 'FAILED'}`);
  if (r.status !== 302) { console.error('Cannot sign in; this would be a Verify blocker.'); process.exit(2); }

  await call('/cart/add', { method: 'POST', body: { productId: 'canvas-tote' } });
  console.log('2. Add a $100 canvas tote to the cart');

  const supportsCoupons = (await text('/checkout')).includes('coupon');
  if (!supportsCoupons) {
    console.log('3. This build has no coupon feature (baseline). Checking plain checkout only.');
  } else {
    // Scenario: invalid coupon is rejected.
    r = await call('/api/coupon', { method: 'POST', json: { code: 'NOPE' } });
    const bad = await r.json();
    if (bad.valid) bug('Reject an invalid coupon', 'NOPE is rejected', 'NOPE was accepted');
    console.log(`3a. Invalid coupon NOPE rejected: ${bad.valid ? 'NO' : 'yes'}`);

    // Scenario: apply SAVE20.
    r = await call('/api/coupon', { method: 'POST', json: { code: 'SAVE20' } });
    const ok = await r.json();
    console.log(`3b. Apply SAVE20: new total ${ok.totalCents / 100}`);

    // Scenario: discount survives a refresh.
    const afterRefresh = money(await text('/checkout'), 'order-total');
    console.log(`3c. Reload checkout: total shows $${afterRefresh}`);
    if (afterRefresh !== '80.00') {
      bug('Keep the discount after refresh', 'Checkout total stays $80.00 after reload', `Checkout total reverts to $${afterRefresh}`);
      await call('/api/coupon', { method: 'POST', json: { code: 'SAVE20' } }); // re-apply so we can continue
    }
  }

  r = await call('/checkout/place', { method: 'POST', body: { coupon: supportsCoupons ? 'SAVE20' : '' } });
  const location = r.headers.get('location');
  console.log(`4. Place order → ${location}`);
  const page = await text(location);
  const shownTotal = money(page, 'confirmation-total');
  const shownCharge = money(page, 'simulated-charge');
  const api = await (await call('/api/orders/latest')).json();
  console.log(`5. Confirmation shows total $${shownTotal}, simulated charge $${shownCharge} (API: ${api.chargeCents / 100})`);

  const expectedTotal = supportsCoupons ? '80.00' : '100.00';
  if (shownTotal !== expectedTotal) bug('Apply the discount at checkout', `Order total is $${expectedTotal}`, `Order total is $${shownTotal}`);
  if (shownCharge !== shownTotal || api.chargeCents / 100 !== Number(shownTotal)) {
    bug('Apply the discount at checkout', `Recorded charge equals the order total ($${shownTotal})`, `Recorded charge is $${shownCharge}`);
  }

  console.log('');
  if (!findings.length) { console.log('PASSED: no bugs found.'); process.exit(0); }
  console.log(`BUGS FOUND (${findings.length}):`);
  findings.forEach((f, i) => console.log(` ${i + 1}. ${f.title}\n    expected: ${f.expected}\n    actual:   ${f.actual}`));
  process.exit(1);
})().catch((e) => { console.error(e); process.exit(2); });
