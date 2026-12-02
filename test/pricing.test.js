'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateTotals } = require('../lib/pricing');

test('single tote costs $100', () => {
  const t = calculateTotals([{ id: 'canvas-tote', qty: 1 }]);
  assert.equal(t.subtotalCents, 10000);
  assert.equal(t.totalCents, 10000);
});

test('empty cart is free', () => {
  assert.equal(calculateTotals([]).totalCents, 0);
});

test('SAVE20 takes 20% off', () => {
  const t = calculateTotals([{ id: 'canvas-tote', qty: 1 }], 'SAVE20');
  assert.equal(t.discountCents, 2000);
  assert.equal(t.totalCents, 8000);
});

test('unknown coupon is ignored', () => {
  assert.equal(calculateTotals([{ id: 'canvas-tote', qty: 1 }], 'NOPE').totalCents, 10000);
});
