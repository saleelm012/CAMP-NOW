import test from "node:test";
import assert from "node:assert/strict";

import { fetchAllGatewayPayments } from "../services/payment/fetchAllGatewayPayments.js";

test("returns empty array when gateway has no payments", async () => {
  const result = await fetchAllGatewayPayments(
    async () => ({ count: 0, items: [] }),
    "order_test",
  );

  assert.deepEqual(result, []);
});

test("returns one captured payment", async () => {
  const payment = { id: "pay_test1", status: "captured" };

  const result = await fetchAllGatewayPayments(
    async () => ({ count: 1, items: [payment] }),
    "order_test",
  );

  assert.deepEqual(result, [payment]);
});

test("fetches multiple pages", async () => {
  const calls = [];

  const result = await fetchAllGatewayPayments(async (_orderId, options) => {
    calls.push(options.skip);

    const count = options.skip === 0 ? 100 : 2;

    return {
      count,
      items: Array.from({ length: count }, (_, i) => ({
        id: `pay_${options.skip + i}`,
      })),
    };
  }, "order_test");

  assert.equal(result.length, 102);
  assert.deepEqual(calls, [0, 100]);
});

test("handles exactly 100 payments", async () => {
  const result = await fetchAllGatewayPayments(async (_orderId, options) => {
    if (options.skip === 0) {
      return {
        count: 100,
        items: Array.from({ length: 100 }, (_, i) => ({
          id: `pay_${i}`,
        })),
      };
    }

    return { count: 0, items: [] };
  }, "order_test");

  assert.equal(result.length, 100);
});

test("rejects incomplete gateway response", async () => {
  await assert.rejects(
    fetchAllGatewayPayments(
      async () => ({ count: 2, items: [{ id: "pay_1" }] }),
      "order_test",
    ),
    /could not be verified/,
  );
});

test("propagates gateway API failure", async () => {
  await assert.rejects(
    fetchAllGatewayPayments(async () => {
      throw new Error("Gateway unavailable");
    }, "order_test"),
    /Gateway unavailable/,
  );
});
