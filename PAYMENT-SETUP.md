# Hosted test checkout

This project supports Razorpay test payments and simulated wallet balances only.
Use a separate Render service and Vercel deployment for testing if the current
store handles real inventory or fulfillment. Never fulfill sandbox orders.

## Render backend

Set these service variables and deploy the backend first.

- NODE_ENV=production
- PAYMENT_MODE=test
- SANDBOX_PAYMENT_ENABLED=true
- TEST_RESERVATION_RELEASE_ENABLED=true enables manual cancellation and
  automatic expiry of unpaid test reservations after gateway checks.
- DEMO_MODE=false
- STORE_CREDIT_ENABLED=false
- MONGO_URI must select a dedicated test database. The default name is
  football_ecommerce_sandbox. For an existing test-only store, set
  SANDBOX_DATABASE_NAME to its exact database name on Render. Never set
  this override for a store with real fulfillment or customer balances.
  Use a transaction-capable cluster and a database user scoped to that database.
- Set RAZORPAY_KEY_ID (rzp_test_ prefix) and RAZORPAY_KEY_SECRET on Render.
  Configure RAZORPAY_WEBHOOK_SECRET to match the test webhook at
  /api/webhooks/razorpay.
- Set FRONTEND_URL to the sandbox frontend origin.

A new database starts empty. Create test accounts, products, stock, and an
address. Use an account with enough simulated credit to cover the order.
Do not copy real customer data. The existing private DEMO_MODE uses separate
access controls and a different database. Keep that deployment separate.

## Vercel frontend

Set VITE_API_URL=/api and confirm both rewrites in frontend/vercel.json
target the intended sandbox Render service before building. Redeploy.
No payment flags or secrets belong in the browser build.

## Verification

With a populated cart, inspect the signed-in GET /api/checkout response.
Both checkout.paymentAvailability.razorpay and checkout.paymentAvailability.wallet
should be true. These flags reflect configuration, not credential validity or
gateway health. Confirm the wallet balance appears and try separate test orders
for each method. Verify payment status and wallet deductions in order history.
If the fields are missing, check the backend deployment and API destination.
