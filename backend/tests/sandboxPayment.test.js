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

test("Sandbox payment disabled in production", () => {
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