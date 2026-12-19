import test from "node:test";
import assert from "node:assert/strict";

import mongoose from "mongoose";

import Order from "../models/Order.js";
import Payment from "../models/Payment.js";

import { processOrderRefund } from "../services/payment/adminRefundService.js";

import {
  PAYMENT_STATUS,
  PAYMENT_METHOD,
} from "../constants/orderConstants.js";

import {
  REFUND_METHOD,
  MAX_REFUND_NOTE_LENGTH,
} from "../constants/refundConstants.js";

// Create Test IDs

const createTestIds = () => ({
  orderId: new mongoose.Types.ObjectId().toString(),

  adminId: new mongoose.Types.ObjectId().toString(),

  userId: new mongoose.Types.ObjectId(),
});

// Configure Wallet Refund Feature for Individual Test

const configureWalletRefund = (t, enabled) => {
  const previousValue = process.env.WALLET_REFUND_ENABLED;

  process.env.WALLET_REFUND_ENABLED = String(enabled);

  // Restore Original Environment Configuration

  t.after(() => {
    if (previousValue === undefined) {
      delete process.env.WALLET_REFUND_ENABLED;
    } else {
      process.env.WALLET_REFUND_ENABLED = previousValue;
    }
  });
};

// Mock Existing Order

const mockExistingOrder = (
  t,
  {
    orderId,
    userId,
    paymentMethod = PAYMENT_METHOD.RAZORPAY,
    paymentStatus = PAYMENT_STATUS.REFUND_PENDING,
    refundPreference,
  },
) => {
  return t.mock.method(Order, "findById", () => ({
    select: () => ({
      lean: async () => ({
        _id: orderId,
        user: userId,
        paymentMethod,
        paymentStatus,
        refundPreference,
      }),
    }),
  }));
};

// Prevent Further Database Operations

const preventDatabaseOperations = (t) => {
  const findPaymentMock = t.mock.method(
    Payment,
    "find",
    () => {
      throw new Error("Payment query should not execute");
    },
  );

  const sessionMock = t.mock.method(
    mongoose,
    "startSession",
    async () => {
      throw new Error("Transaction should not start");
    },
  );

  return {
    findPaymentMock,
    sessionMock,
  };
};

// Verify No Further Database Operations

const assertNoDatabaseOperations = ({
  findPaymentMock,
  sessionMock,
}) => {
  assert.equal(findPaymentMock.mock.callCount(), 0);

  assert.equal(sessionMock.mock.callCount(), 0);
};

// Test 1: Duplicate Refund Prevention

test("Should reject an already refunded order", async (t) => {
  const ids = createTestIds();

  const findOrderMock = mockExistingOrder(t, {
    ...ids,
    paymentStatus: PAYMENT_STATUS.REFUNDED,
  });

  const databaseMocks = preventDatabaseOperations(t);

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId: ids.orderId,
        adminId: ids.adminId,
        refundConfirmed: true,
        note: "Duplicate refund prevention test",
      }),
    {
      statusCode: 409,
      message: "Order is already refunded",
    },
  );

  assert.equal(findOrderMock.mock.callCount(), 1);

  assertNoDatabaseOperations(databaseMocks);
});

// Test 2: Invalid Order ID

test("Should reject an invalid order ID", async (t) => {
  const { adminId } = createTestIds();

  const findOrderMock = t.mock.method(
    Order,
    "findById",
    () => {
      throw new Error("Order query should not execute");
    },
  );

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId: "invalid-order-id",
        adminId,
        refundConfirmed: true,
      }),
    {
      statusCode: 400,
      message: "Invalid order or admin ID",
    },
  );

  assert.equal(findOrderMock.mock.callCount(), 0);
});

// Test 3: Invalid Admin ID

test("Should reject an invalid admin ID", async (t) => {
  const { orderId } = createTestIds();

  const findOrderMock = t.mock.method(
    Order,
    "findById",
    () => {
      throw new Error("Order query should not execute");
    },
  );

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId,
        adminId: "invalid-admin-id",
        refundConfirmed: true,
      }),
    {
      statusCode: 400,
      message: "Invalid order or admin ID",
    },
  );

  assert.equal(findOrderMock.mock.callCount(), 0);
});

// Test 4: Invalid Refund Method

test("Should reject an invalid refund method", async (t) => {
  const { orderId, adminId } = createTestIds();

  const findOrderMock = t.mock.method(
    Order,
    "findById",
    () => {
      throw new Error("Order query should not execute");
    },
  );

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId,
        adminId,
        refundConfirmed: true,
        refundMethod: "invalid_method",
      }),
    {
      statusCode: 400,
      message: "Invalid refund method",
    },
  );

  assert.equal(findOrderMock.mock.callCount(), 0);
});

// Test 5: Invalid Refund Note Type

test("Should reject a non-string refund note", async (t) => {
  const { orderId, adminId } = createTestIds();

  const findOrderMock = t.mock.method(
    Order,
    "findById",
    () => {
      throw new Error("Order query should not execute");
    },
  );

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId,
        adminId,
        refundConfirmed: true,
        note: 12345,
      }),
    {
      statusCode: 400,
      message: "Invalid refund note",
    },
  );

  assert.equal(findOrderMock.mock.callCount(), 0);
});

// Test 6: Refund Note Length

test(
  "Should reject a refund note exceeding the maximum length",
  async (t) => {
    const { orderId, adminId } = createTestIds();

    const findOrderMock = t.mock.method(
      Order,
      "findById",
      () => {
        throw new Error("Order query should not execute");
      },
    );

    await assert.rejects(
      () =>
        processOrderRefund({
          orderId,
          adminId,
          refundConfirmed: true,
          note: "a".repeat(MAX_REFUND_NOTE_LENGTH + 1),
        }),
      {
        statusCode: 400,
        message: "Invalid refund note",
      },
    );

    assert.equal(findOrderMock.mock.callCount(), 0);
  },
);

// Test 7: Order Not Found

test("Should reject a non-existing order", async (t) => {
  const { orderId, adminId } = createTestIds();

  const findOrderMock = t.mock.method(
    Order,
    "findById",
    () => ({
      select: () => ({
        lean: async () => null,
      }),
    }),
  );

  const databaseMocks = preventDatabaseOperations(t);

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId,
        adminId,
        refundConfirmed: true,
      }),
    {
      statusCode: 404,
      message: "Order not found",
    },
  );

  assert.equal(findOrderMock.mock.callCount(), 1);

  assertNoDatabaseOperations(databaseMocks);
});

// Test 8: Refund Pending Validation

test(
  "Should reject an order without a pending refund",
  async (t) => {
    const ids = createTestIds();

    const findOrderMock = mockExistingOrder(t, {
      ...ids,
      paymentStatus: PAYMENT_STATUS.PAID,
    });

    const databaseMocks = preventDatabaseOperations(t);

    await assert.rejects(
      () =>
        processOrderRefund({
          orderId: ids.orderId,
          adminId: ids.adminId,
          refundConfirmed: true,
        }),
      {
        statusCode: 409,
        message: "No pending refund found",
      },
    );

    assert.equal(findOrderMock.mock.callCount(), 1);

    assertNoDatabaseOperations(databaseMocks);
  },
);

// Test 9: Disabled Wallet Refund Protection

test(
  "Should reject wallet refunds while the feature is disabled",
  async (t) => {
    // Disable Wallet Refund for This Test Only

    configureWalletRefund(t, false);

    const ids = createTestIds();

    const findOrderMock = mockExistingOrder(t, {
      ...ids,

      refundPreference: {
        method: REFUND_METHOD.WALLET,
        selectedAt: new Date(),
      },
    });

    const databaseMocks = preventDatabaseOperations(t);

    await assert.rejects(
      () =>
        processOrderRefund({
          orderId: ids.orderId,
          adminId: ids.adminId,
          refundConfirmed: true,
          refundMethod: REFUND_METHOD.WALLET,
          note: "Simulated wallet refund test",
        }),
      {
        statusCode: 409,
        message: "Wallet refund integration is not enabled",
      },
    );

    assert.equal(findOrderMock.mock.callCount(), 1);

    assertNoDatabaseOperations(databaseMocks);
  },
);

// Test 10: Unsupported Payment Provider

test("Should reject legacy mock payment refunds", async (t) => {
  const ids = createTestIds();

  mockExistingOrder(t, ids);

  const findPaymentMock = t.mock.method(
    Payment,
    "find",
    () => ({
      select: () => ({
        limit: () => ({
          lean: async () => [
            {
              providerMode: "mock",
            },
          ],
        }),
      }),
    }),
  );

  const sessionMock = t.mock.method(
    mongoose,
    "startSession",
    async () => {
      throw new Error("Transaction should not start");
    },
  );

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId: ids.orderId,
        adminId: ids.adminId,
        refundConfirmed: true,
        refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
      }),
    {
      statusCode: 409,
      message: "Unsupported refund payment provider",
    },
  );

  assert.equal(findPaymentMock.mock.callCount(), 1);

  assert.equal(sessionMock.mock.callCount(), 0);
});

// Test 11: Consent rejection from the transactional service is propagated

test("Should propagate wallet consent rejection from the transaction", async (t) => {
  configureWalletRefund(t, true);
  const ids = createTestIds();
  const order = { _id: ids.orderId, user: ids.userId,
    paymentMethod: PAYMENT_METHOD.RAZORPAY,
    paymentStatus: PAYMENT_STATUS.REFUND_PENDING,
    refundPreference: { method: REFUND_METHOD.ORIGINAL_PAYMENT, selectedAt: new Date() } };
  const orderMock = t.mock.method(Order, "findById", () => ({
    select: () => ({ lean: async () => order }),
    session: async () => order,
  }));
  const session = { withTransaction: async (callback) => callback(), endSession: async () => {} };
  const sessionMock = t.mock.method(mongoose, "startSession", async () => session);
  const paymentMock = t.mock.method(Payment, "find", () => { throw new Error("Payment query should not execute"); });
  await assert.rejects(() => processOrderRefund({
    orderId: ids.orderId, adminId: ids.adminId, refundConfirmed: true,
    refundMethod: REFUND_METHOD.WALLET, note: "Consent not confirmed",
  }), { statusCode: 409, message: "Customer consent and reference are required" });
  assert.equal(orderMock.mock.callCount(), 2);
  assert.equal(sessionMock.mock.callCount(), 1);
  assert.equal(paymentMock.mock.callCount(), 0);
});