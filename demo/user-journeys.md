# User journeys for Acme Shop

Enter these on the repo's **Journey Testing > User journeys** page with **Add user journey**,
or let **Map with an Agent** propose them and compare. Fields and limits follow the Verify docs
(title, user/role, goal, 1-50 steps with one action each, optional assertions, optional tags).
Journeys run in separate sandboxes, so none may depend on another.

## 1. Sign in with the test account
- **User / role:** Returning customer
- **Goal:** Reach the cart after signing in; bad credentials are refused.
- **Steps:**
  1. Open /login
  2. Submit a wrong password
  3. Submit the test account from TEST_USER_EMAIL / TEST_USER_PASSWORD
- **Assertions:**
  - The wrong password shows "Invalid email or password."
  - The valid login lands on /cart
- **Tags:** smoke, auth

## 2. Checkout without a coupon
- **User / role:** Signed-in customer
- **Goal:** Buy one tote at full price.
- **Steps:**
  1. Sign in
  2. Add the Canvas tote to the cart
  3. Go to checkout and place the order
  4. Read the confirmation page and GET /api/orders/latest
- **Assertions:**
  - Order total is $100.00
  - Simulated charge is $100.00
- **Tags:** smoke, checkout

## 3. Checkout with a coupon
- **User / role:** Signed-in customer with a discount code
- **Goal:** Complete an order with a valid discount.
- **Steps:**
  1. Sign in and add a $100 Canvas tote to the cart
  2. Go to checkout, apply SAVE20, then place the order
  3. Check the recorded charge on the confirmation page and in GET /api/orders/latest
- **Assertions:**
  - The order total and the simulated charge both equal $80.00
  - A discount line of -$20.00 is shown
- **Tags:** checkout, coupon

## 4. Reject an invalid coupon
- **User / role:** Signed-in customer
- **Goal:** Learn that a wrong code does nothing.
- **Steps:**
  1. Sign in and add the tote to the cart
  2. Go to checkout and apply NOPE
- **Assertions:**
  - An error is shown and the total stays $100.00
- **Tags:** checkout, coupon

## 5. Keep the discount after a refresh
- **User / role:** Signed-in customer
- **Goal:** Not lose an applied coupon by reloading the page.
- **Steps:**
  1. Sign in and add the tote to the cart
  2. Apply SAVE20 at checkout
  3. Reload the checkout page
- **Assertions:**
  - The order total still shows $80.00
- **Tags:** checkout, coupon
