import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  ORDER_STATUS,
  RETURN_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  REFUND_STATUS,
} from "../../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
} from "../../constants/paymentGatewayConstants.js";

import {
  REFUND_REQUEST_STATE,
  MAX_REFUND_NOTE_LENGTH,
} from "../../constants/refundConstants.js";

import {
  simulateTestRefund,
} from "./testRefundGateway.js";

// Create Service Error

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  return error;
};

// Process Simulated Test Refund

export const processTestRefund = async ({
  orderId,
  adminId,
  note = "",
}) => {
  // Validate Test Environment

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw createError("Test refund is unavailable", 403);
  }

  // Validate IDs

  if (
    !mongoose.isObjectIdOrHexString(orderId) ||
    !mongoose.isObjectIdOrHexString(adminId)
  ) {
    throw createError("Invalid order or admin ID");
  }

  // Validate Note

  if (
    typeof note !== "string" ||
    note.trim().length > MAX_REFUND_NOTE_LENGTH
  ) {
    throw createError("Invalid refund note");
  }

  const normalizedNote = note.trim();
  const requestId = randomUUID();

  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        // Find Order

        const order = await Order.findById(orderId)
          .session(session);

        if (!order) {
          throw createError("Order not found", 404);
        }

        // Validate Order Eligibility

        const isReturned =
          order.orderStatus === ORDER_STATUS.RETURNED &&
          order.returnRequest?.status === RETURN_STATUS.COMPLETED;

        const isCancelled =
          order.orderStatus === ORDER_STATUS.CANCELLED;

        if (!isReturned && !isCancelled) {
          throw createError(
            "Order is not eligible for refund",
            409,
          );
        }

        if (
          order.paymentMethod !== PAYMENT_METHOD.RAZORPAY ||
          order.paymentStatus !== PAYMENT_STATUS.REFUND_PENDING
        ) {
          throw createError(
            "No eligible pending test refund",
            409,
          );
        }

        // Find Associated Payment

        const payments = await Payment.find({
          order: order._id,
          user: order.user,
          method: PAYMENT_METHOD.RAZORPAY,
          providerMode: PAYMENT_PROVIDER_MODE.TEST,
          status: PAYMENT_STATUS.REFUND_PENDING,
        })
          .limit(2)
          .session(session);

        if (payments.length !== 1) {
          throw createError(
            "Unable to identify a unique refundable payment",
            409,
          );
        }

        const payment = payments[0];

        // Validate Refund Details

        if (
          payment.refund?.status !== REFUND_STATUS.PENDING ||
          payment.refund.amount !== payment.amount ||
          payment.amount !== order.pricing.totalAmount ||
          payment.currency !== order.pricing.currency ||
          !Number.isSafeInteger(payment.amount) ||
          payment.amount <= 0
        ) {
          throw createError("Invalid refund details", 409);
        }

        // Prevent Duplicate Refund

        if (
          payment.refund.requestId ||
          payment.refund.razorpayRefundId ||
          (
            payment.refund.requestState &&
            payment.refund.requestState !==
              REFUND_REQUEST_STATE.NOT_STARTED
          )
        ) {
          throw createError(
            "Refund request already exists",
            409,
          );
        }

        // Track Refund Request

        payment.refund.requestId = requestId;

        payment.refund.requestState =
          REFUND_REQUEST_STATE.PROCESSING;

        payment.refund.initiatedBy = adminId;
        payment.refund.initiatedAt = new Date();

        // Simulate Refund Locally

        const result = await simulateTestRefund({
          paymentId: String(payment._id),
          requestId,
          amount: payment.amount,
          currency: payment.currency,
        });

        // Validate Simulation Result

        if (
          result.simulated !== true ||
          result.status !== "processed" ||
          result.requestId !== requestId ||
          result.paymentId !== String(payment._id) ||
          result.amount !== payment.amount ||
          result.currency !== payment.currency
        ) {
          throw createError(
            "Refund simulation verification failed",
            409,
          );
        }

        const now = new Date();

        // Update Refund Details

        payment.refund.requestState =
          REFUND_REQUEST_STATE.COMPLETED;

        payment.refund.status = REFUND_STATUS.PROCESSED;

        payment.refund.processedAt = now;

        // Update Payment Status

        payment.status = PAYMENT_STATUS.REFUNDED;

        payment.statusHistory.push({
          status: PAYMENT_STATUS.REFUNDED,

          note: `Test refund simulated by admin ${adminId}${
            normalizedNote ? `: ${normalizedNote}` : ""
          }`,

          changedAt: now,
        });

        // Synchronize Order

        order.paymentStatus = PAYMENT_STATUS.REFUNDED;

        // Save Payment and Order

        await payment.save({ session });

        await order.save({ session });

        // Return Result

        return {
          message: "Test refund simulated successfully",

          orderId: order._id,

          orderStatus: order.orderStatus,

          paymentStatus: order.paymentStatus,

          refundStatus: payment.refund.status,

          refundAmount: payment.refund.amount,

          currency: payment.currency,

          processedAt: now,

          requestId,

          isMockRefund: false,

          isSimulatedRefund: true,
        };
      },
      {
        readConcern: {
          level: "snapshot",
        },

        writeConcern: {
          w: "majority",
        },

        readPreference: "primary",
      },
    );
  } finally {
    await session.endSession();
  }
};