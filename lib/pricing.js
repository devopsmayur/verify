'use strict';

const PRODUCTS = {
  'canvas-tote': { id: 'canvas-tote', name: 'Canvas tote', priceCents: 10000 },
};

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

function calculateTotals(cart) {
  const lines = cartLines(cart);
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineCents, 0);
  return { lines, subtotalCents, discountCents: 0, totalCents: subtotalCents };
}

module.exports = { PRODUCTS, formatCents, cartLines, calculateTotals };
