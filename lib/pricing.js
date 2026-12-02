'use strict';

const PRODUCTS = {
  'canvas-tote': { id: 'canvas-tote', name: 'Canvas tote', priceCents: 10000 },
};

const COUPONS = {
  SAVE20: { percent: 20 },
};

function findCoupon(code) {
  return COUPONS[String(code || '').trim().toUpperCase()] || null;
}

function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function cartLines(cart) {
  return cart.map((item) => {
    const product = PRODUCTS[item.id];
    return {
      id: item.id,
      name: product.name,
      qty: item.qty,
      unitCents: product.priceCents,
      lineCents: product.priceCents * item.qty,
    };
  });
}

function calculateTotals(cart, couponCode) {
  const lines = cartLines(cart);
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineCents, 0);
  const coupon = findCoupon(couponCode);
  const discountCents = coupon ? Math.round((subtotalCents * coupon.percent) / 100) : 0;
  return { lines, subtotalCents, discountCents, totalCents: subtotalCents - discountCents };
}

module.exports = { PRODUCTS, findCoupon, formatCents, cartLines, calculateTotals };
