import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  REFUND_STATUS,
} from "../../constants/orderConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import {
  REFUND_METHOD,
  REFUND_REQUEST_STATE,
  MAX_REFUND_NOTE_LENGTH,
} from "../../constants/refundConstants.js";

import { validateRefundConsent } from "../../validators/refundConsentValidator.js";

import { refundToWallet } from "../wallet/walletRefundService.js";

// Create Service Error

const createError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Process Simulated Wallet Refund

export const processWalletRefund = async ({ orderId, adminId, note = "" }) => {
  // Validate Test Environment

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw createError("Simulated wallet refunds are disabled", 403);
  }

  // Validate IDs

  if (
    !mongoose.isObjectIdOrHexString(orderId) ||
    !mongoose.isObjectIdOrHexString(adminId)
  ) {
    throw createError("Invalid order or admin ID");
  }

  // Validate Note

  if (typeof note !== "string" || note.trim().length > MAX_REFUND_NOTE_LENGTH) {
    throw createError("Invalid refund note");
  }

  const normalizedNote = note.trim();

  const requestId = randomUUID();

  // Start Wallet Refund Transaction

  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        // Find Order

        const order = await Order.findById(orderId).session(session);

        if (!order) {
          throw createError("Order not found", 404);
        }

        // Prevent Duplicate Refund

        if (order.paymentStatus === PAYMENT_STATUS.REFUNDED) {
          throw createError("Order is already refunded", 409);
        }

        // Validate Pending Refund

        if (order.paymentStatus !== PAYMENT_STATUS.REFUND_PENDING) {
          throw createError("No pending refund found", 409);
        }

        // Validate Payment Method

        if (order.paymentMethod !== PAYMENT_METHOD.RAZORPAY) {
          throw createError("Unsupported wallet refund payment method", 409);
        }

        // Validate Customer Wallet Refund Consent

        validateRefundConsent({
          order,
          refundMethod: REFUND_METHOD.WALLET,
        });

        // Find Associated Payment

        const payments = await Payment.find({
          order: order._id,
          user: order.user,
          method: PAYMENT_METHOD.RAZORPAY,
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

        // Validate Payment Eligibility

        if (
          payment.providerMode !== PAYMENT_PROVIDER_MODE.TEST ||
          !payment.paidAt ||
          !payment.razorpayPaymentId ||
          payment.refund?.status !== REFUND_STATUS.PENDING
        ) {
          throw createError(
            "Payment is not eligible for simulated wallet refund",
            409,
          );
        }

        // Validate Existing Refund Method

        if (
          payment.refund.method &&
          payment.refund.method !== REFUND_METHOD.WALLET
        ) {
          throw createError("Refund method conflict", 409);
        }

        // Prevent Duplicate Refund Request

        if (
          payment.refund.requestId ||
          payment.refund.razorpayRefundId ||
          (payment.refund.requestState &&
            payment.refund.requestState !== REFUND_REQUEST_STATE.NOT_STARTED)
        ) {
          throw createError("Refund request already exists", 409);
        }

        // Set Refund Method

        payment.refund.method = REFUND_METHOD.WALLET;

        // Track Refund Request

        payment.refund.requestId = requestId;

        payment.refund.requestState = REFUND_REQUEST_STATE.PROCESSING;

        payment.refund.initiatedBy = adminId;

        payment.refund.initiatedAt = new Date();

        // Credit Customer Wallet

        const result = await refundToWallet({
          order,
          payment,
          session,
        });

        // Prevent Duplicate Wallet Credit

        if (result.alreadyProcessed) {
          throw createError("Existing wallet refund requires review", 409);
        }

        const now = new Date();

        // Update Refund Request State

        payment.refund.requestState = REFUND_REQUEST_STATE.COMPLETED;

        // Update Refund Details

        payment.refund.status = REFUND_STATUS.PROCESSED;

        payment.refund.processedAt = now;

        // Update Payment Status

        payment.status = PAYMENT_STATUS.REFUNDED;

        // Update Payment History

        payment.statusHistory.push({
          status: PAYMENT_STATUS.REFUNDED,

          note: `Simulated wallet refund by admin ${adminId}${
            normalizedNote ? `: ${normalizedNote}` : ""
          }`.slice(0, 500),

          changedAt: now,
        });

        // Synchronize Order Payment Status

        order.paymentStatus = PAYMENT_STATUS.REFUNDED;

        // Save Payment And Order

        await payment.save({ session });

        await order.save({ session });

        // Return Wallet Refund Result

        return {
          message: "Simulated wallet refund completed successfully",

          orderId: order._id,

          orderStatus: order.orderStatus,

          paymentStatus: order.paymentStatus,

          refundStatus: payment.refund.status,

          refundMethod: payment.refund.method,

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
