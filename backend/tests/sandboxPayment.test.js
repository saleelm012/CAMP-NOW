import test from "node:test";
import assert from "node:assert/strict";

process.env.PAYMENT_MODE = "test";
process.env.NODE_ENV = "test";

const { isSandboxPaymentEnabled } = await import(
  "../config/sandboxPayment.js"
);

test("Sandbox payment enabled in development", () => {
  process.env.NODE_ENV = "development";

  assert.equal(isSandboxPaymentEnabled(), true);
});

test("Sandbox payment enabled in test environment", () => {
  process.env.NODE_ENV = "test";

  assert.equal(isSandboxPaymentEnabled(), true);
});

test("Sandbox payment disabled in production by default", (t) => {
  const previousEnv = { ...process.env };
  t.after(() => { process.env = previousEnv; });
  delete process.env.SANDBOX_PAYMENT_ENABLED;
  process.env.NODE_ENV = "production";

  assert.equal(isSandboxPaymentEnabled(), false);
});

test("Demo wallet disabled without explicit configuration", async () => {
  const { isDemoWalletEnabled } = await import(
    "../config/sandboxPayment.js"
  );

  const previousFlag = process.env.DEMO_WALLET_ENABLED;

  try {
    process.env.DEMO_WALLET_ENABLED = "false";

    assert.equal(isDemoWalletEnabled(), false);
  } finally {
    if (previousFlag === undefined) {
      delete process.env.DEMO_WALLET_ENABLED;
    } else {
      process.env.DEMO_WALLET_ENABLED = previousFlag;
    }
  }
});

test("Demo wallet requires an isolated database", async () => {
  const { isDemoWalletEnabled } = await import(
    "../config/sandboxPayment.js"
  );

  const previousEnv = { ...process.env };

  try {
    process.env.NODE_ENV = "production";
    process.env.DEMO_MODE = "true";
    process.env.DEMO_WALLET_ENABLED = "true";
    process.env.DEMO_ACCESS_TOKEN = "a".repeat(32);

    process.env.MONGO_URI =
      "mongodb://localhost:27017/football_ecommerce_demo";

    assert.equal(isDemoWalletEnabled(), true);

    process.env.MONGO_URI =
      "mongodb://localhost:27017/football_ecommerce";

    assert.equal(isDemoWalletEnabled(), false);

    process.env.DEMO_MODE = "false";

    assert.equal(isDemoWalletEnabled(), false);
  } finally {
    process.env = previousEnv;
  }
});

test("Hosted sandbox requires explicit isolation and exposes only availability", async (t) => {
  const previousEnv = { ...process.env };
  t.after(() => { process.env = previousEnv; });
  const { getPaymentAvailability } = await import("../config/sandboxPayment.js");
  delete process.env.SANDBOX_DATABASE_NAME;
  Object.assign(process.env, {
    NODE_ENV: "production",
    PAYMENT_MODE: "test",
    DEMO_MODE: "false",
    DEMO_WALLET_ENABLED: "false",
    STORE_CREDIT_ENABLED: "false",
    SANDBOX_PAYMENT_ENABLED: "true",
    MONGO_URI: "mongodb+srv://example.invalid/football_ecommerce_sandbox?retryWrites=true",
    RAZORPAY_KEY_ID: "rzp_test_example",
    RAZORPAY_KEY_SECRET: "example",
  });
  assert.deepEqual(getPaymentAvailability(), { razorpay: true, wallet: true });
  process.env.RAZORPAY_KEY_ID = "rzp_live_example";
  assert.deepEqual(getPaymentAvailability(), { razorpay: false, wallet: true });
  process.env.STORE_CREDIT_ENABLED = "true";
  assert.equal(isSandboxPaymentEnabled(), false);
  process.env.STORE_CREDIT_ENABLED = "false";
  process.env.MONGO_URI = "mongodb://localhost/football_ecommerce";
  assert.deepEqual(getPaymentAvailability(), { razorpay: false, wallet: false });

  process.env.RAZORPAY_KEY_ID = "rzp_test_example";
  process.env.SANDBOX_DATABASE_NAME = "football_ecommerce";
  assert.deepEqual(getPaymentAvailability(), { razorpay: true, wallet: true });
  process.env.SANDBOX_PAYMENT_ENABLED = "false";
  assert.deepEqual(getPaymentAvailability(), { razorpay: false, wallet: false });
  process.env.SANDBOX_PAYMENT_ENABLED = "true";
  process.env.MONGO_URI = "mongodb://localhost/football_ecommerce_demo";
  process.env.SANDBOX_DATABASE_NAME = "football_ecommerce_demo";
  assert.equal(isSandboxPaymentEnabled(), false);
});
