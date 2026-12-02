'use strict';

// Simulated payment provider. Nothing leaves the process; the "charge" is just
// a record so a tester can compare it to what the UI told the customer.
function simulateCharge(order) {
  return { amountCents: order.subtotalCents, currency: 'USD', status: 'succeeded' };
}

module.exports = { simulateCharge };
