import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";
import refundConfig from "../../config/refund.js";

import {
  isSandboxPaymentEnabled,
  isDemoWalletEnabled,
} from "../../config/sandboxPayment.js";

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

export const processWalletRefund = async ({
  orderId,
  adminId,
  customerConsentConfirmed = false,
  note = "",
}) => {
  if (!refundConfig.walletRefundEnabled) {
    throw createError("Wallet refund integration is not enabled", 409);
  }
  // Validate Test Environment

  if (!isSandboxPaymentEnabled() && !isDemoWalletEnabled()) {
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

        const isCOD = order.paymentMethod === PAYMENT_METHOD.COD;

        const isRazorpay = order.paymentMethod === PAYMENT_METHOD.RAZORPAY;

        if (!isCOD && !isRazorpay) {
          throw createError("Unsupported wallet refund payment method", 409);
        }

        if (isRazorpay && !isSandboxPaymentEnabled()) {
          throw createError(
            "Razorpay wallet refunds require sandbox testing",
            403,
          );
        }

        // Validate Customer Wallet Refund Consent

        // Preserve existing customer consent, or record actual consent
        // obtained by the admin for this simulated refund.
        let hasStoredConsent = false;
        try {
          validateRefundConsent({
            order,
            refundMethod: REFUND_METHOD.WALLET,
          });
          hasStoredConsent = true;
        } catch (error) {
          if (error.statusCode !== 409) throw error;
        }

        if (
          !hasStoredConsent &&
          (customerConsentConfirmed !== true || !normalizedNote)
        ) {
          throw createError("Customer consent and reference are required", 409);
        }

        // Find Associated Payment

        const payments = await Payment.find({
          order: order._id,
          user: order.user,
          method: order.paymentMethod,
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

        const paidAt = payment.paidAt
          ? new Date(payment.paidAt).getTime()
          : NaN;

        if (
          !Number.isFinite(paidAt) ||
          paidAt > Date.now() ||
          payment.refund?.status !== REFUND_STATUS.PENDING
        ) {
          throw createError(
            "Payment is not eligible for simulated wallet refund",
            409,
          );
        }

        // Validate Razorpay Payment Integrity

        if (
          isRazorpay &&
          (payment.providerMode !== PAYMENT_PROVIDER_MODE.TEST ||
            !payment.razorpayPaymentId)
        ) {
          throw createError("Invalid Razorpay test payment", 409);
        }

        // Validate COD Payment Integrity

        if (
          isCOD &&
          (payment.attemptNumber !== 1 ||
            payment.razorpayOrderId ||
            payment.razorpayPaymentId)
        ) {
          throw createError("Invalid COD payment information", 409);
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

        // Record consent in the same transaction as the simulated credit.
        payment.refund.customerConsent = {
          confirmed: true,
          recordedBy: adminId,
          recordedAt: new Date(),
          reference: hasStoredConsent
            ? "Existing customer wallet preference"
            : normalizedNote,
        };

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
