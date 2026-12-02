'use strict';

const { formatCents } = require('./pricing');

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function layout(title, body, user) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Acme Shop</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 16px;color:#1a1a1a}
  header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ddd;padding-bottom:12px;margin-bottom:24px}
  a{color:#d9480f} button{background:#d9480f;color:#fff;border:0;padding:8px 14px;border-radius:6px;cursor:pointer;font-size:14px}
  input{padding:8px;border:1px solid #bbb;border-radius:6px;font-size:14px}
  table{width:100%;border-collapse:collapse} td{padding:6px 0} td.n{text-align:right}
  .row-total td{border-top:1px solid #ddd;font-weight:600}
  .ok{color:#2b8a3e} .err{color:#c92a2a} .muted{color:#666;font-size:13px}
</style></head><body>
<header><strong>Acme Shop</strong><span class="muted">${user ? esc(user.email) + ' · <a href="/logout">Log out</a>' : ''}</span></header>
${body}
</body></html>`;
}

function loginPage(error) {
  return layout('Log in', `
<h1>Log in</h1>
${error ? `<p class="err" id="login-error">${esc(error)}</p>` : ''}
<form method="post" action="/login">
  <p><label>Email<br><input name="email" type="email" required autofocus></label></p>
  <p><label>Password<br><input name="password" type="password" required></label></p>
  <button type="submit">Log in</button>
</form>`);
}

function cartPage(user, totals) {
  const rows = totals.lines.map((l) => `<tr><td>${esc(l.name)}</td><td class="n">${l.qty} × ${formatCents(l.unitCents)}</td></tr>`).join('');
  return layout('Cart', `
<h1>Your cart</h1>
${totals.lines.length ? `<table>${rows}<tr class="row-total"><td>Subtotal</td><td class="n">${formatCents(totals.subtotalCents)}</td></tr></table>
<p><a href="/checkout"><button type="button">Go to checkout</button></a></p>` : '<p>Your cart is empty.</p>'}
<h2>Products</h2>
<form method="post" action="/cart/add">
  <input type="hidden" name="productId" value="canvas-tote">
  <p>Canvas tote &mdash; ${formatCents(10000)} <button type="submit" id="add-tote">Add to cart</button></p>
</form>
<form method="post" action="/cart/clear"><button type="submit" id="clear-cart">Empty cart</button></form>`, user);
}

function checkoutPage(user, totals) {
  const rows = totals.lines.map((l) => `<tr><td>${esc(l.name)}</td><td class="n">${l.qty} × ${formatCents(l.unitCents)}</td></tr>`).join('');
  return layout('Checkout', `
<h1>Checkout</h1>
<table>${rows}
${totals.discountCents ? `<tr><td>Discount</td><td class="n">−${formatCents(totals.discountCents)}</td></tr>` : ''}
<tr class="row-total"><td>Order total</td><td class="n" id="order-total">${formatCents(totals.totalCents)}</td></tr></table>
<p><input id="coupon-input" placeholder="Coupon code" autocomplete="off"> <button type="button" id="apply-coupon">Apply</button></p>
<p id="coupon-message" class="muted"></p>
<form method="post" action="/checkout/place">
  <input type="hidden" name="coupon" id="coupon-field" value="">
  <p><button type="submit" id="place-order">Place order</button></p>
</form>
<script>
document.getElementById('apply-coupon').addEventListener('click', async () => {
  const code = document.getElementById('coupon-input').value;
  const res = await fetch('/api/coupon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
  const data = await res.json();
  const msg = document.getElementById('coupon-message');
  if (data.valid) {
    document.getElementById('coupon-field').value = data.code;
    document.getElementById('order-total').textContent = '$' + (data.totalCents / 100).toFixed(2);
    msg.textContent = data.code + ' applied'; msg.className = 'ok';
  } else {
    msg.textContent = 'Invalid coupon code'; msg.className = 'err';
  }
});
</script>`, user);
}

function confirmationPage(user, order) {
  const rows = order.lines.map((l) => `<tr><td>${esc(l.name)}</td><td class="n">${l.qty} × ${formatCents(l.unitCents)}</td></tr>`).join('');
  return layout('Order confirmed', `
<h1 class="ok" id="order-confirmed">Order confirmed</h1>
<p class="muted">Order ${esc(order.id)}</p>
<table>${rows}
<tr><td>Subtotal</td><td class="n" id="subtotal">${formatCents(order.subtotalCents)}</td></tr>
${order.couponCode ? `<tr><td>${esc(order.couponCode)} discount</td><td class="n" id="discount">−${formatCents(order.discountCents)}</td></tr>` : ''}
<tr class="row-total"><td>Order total</td><td class="n" id="confirmation-total">${formatCents(order.totalCents)}</td></tr>
<tr><td>Simulated charge</td><td class="n" id="simulated-charge">${formatCents(order.charge.amountCents)}</td></tr></table>
<p><a href="/cart">Continue shopping</a></p>`, user);
}

module.exports = { loginPage, cartPage, checkoutPage, confirmationPage };
