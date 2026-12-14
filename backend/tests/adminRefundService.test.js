import test from "node:test";
import assert from "node:assert/strict";

import mongoose from "mongoose";

import Order from "../models/Order.js";
import Payment from "../models/Payment.js";

import {
  processOrderRefund,
} from "../services/payment/adminRefundService.js";

import {
  PAYMENT_STATUS,
  PAYMENT_METHOD,
} from "../constants/orderConstants.js";

// Test Duplicate Refund Prevention

test("Should reject an already refunded order", async (t) => {
  const orderId = new mongoose.Types.ObjectId().toString();

  const adminId = new mongoose.Types.ObjectId().toString();

  const userId = new mongoose.Types.ObjectId();

  // Mock Existing Refunded Order

  const findOrderMock = t.mock.method(
    Order,
    "findById",
    () => ({
      select: () => ({
        lean: async () => ({
          _id: orderId,
          user: userId,
          paymentMethod: PAYMENT_METHOD.RAZORPAY,
          paymentStatus: PAYMENT_STATUS.REFUNDED,
        }),
      }),
    }),
  );

  // Prevent Further Payment Operations

  const findPaymentMock = t.mock.method(
    Payment,
    "find",
    () => {
      throw new Error("Payment query should not execute");
    },
  );

  // Prevent Database Transaction

  const sessionMock = t.mock.method(
    mongoose,
    "startSession",
    async () => {
      throw new Error("Transaction should not start");
    },
  );

  // Execute Duplicate Refund Request

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId,
        adminId,
        refundConfirmed: true,
        note: "Duplicate refund prevention test",
      }),
    (error) => {
      assert.equal(error.statusCode, 409);

      assert.equal(
        error.message,
        "Order is already refunded",
      );

      return true;
    },
  );

  // Verify No Further Operations

  assert.equal(findOrderMock.mock.callCount(), 1);

  assert.equal(findPaymentMock.mock.callCount(), 0);

  assert.equal(sessionMock.mock.callCount(), 0);
});