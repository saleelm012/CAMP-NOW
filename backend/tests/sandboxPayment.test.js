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