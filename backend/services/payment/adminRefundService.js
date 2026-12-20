import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import refundConfig from "../../config/refund.js";

import {
  isSandboxPaymentEnabled,
  isDemoWalletEnabled,
} from "../../config/sandboxPayment.js";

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
  REFUND_METHOD,
  MAX_REFUND_NOTE_LENGTH,
} from "../../constants/refundConstants.js";

import {
  validateRefundConsent,
} from "../../validators/refundConsentValidator.js";

import { processTestRefund } from "./testRefundService.js";
import { processWalletRefund } from "./walletRefundProcessingService.js";

// Create Service Error

const createError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Process Pending Refund

export const processOrderRefund = async ({
  orderId,
  adminId,
  refundConfirmed,
  refundMethod = REFUND_METHOD.ORIGINAL_PAYMENT,
  customerConsentConfirmed = false,
  note = "",
}) => {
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

  // Validate Refund Method

  if (!Object.values(REFUND_METHOD).includes(refundMethod)) {
    throw createError("Invalid refund method");
  }

  // Find Existing Order

  const existingOrder = await Order.findById(orderId)
    .select("user paymentMethod paymentStatus refundPreference")
    .lean();

  if (!existingOrder) {
    throw createError("Order not found", 404);
  }

  // Prevent Duplicate Refund

  if (existingOrder.paymentStatus === PAYMENT_STATUS.REFUNDED) {
    throw createError("Order is already refunded", 409);
  }

  // Validate Pending Refund

  if (
    existingOrder.paymentStatus !== PAYMENT_STATUS.REFUND_PENDING
  ) {
    throw createError("No pending refund found", 409);
  }

  // Validate Wallet Feature Availability

  if (
    refundMethod === REFUND_METHOD.WALLET &&
    !refundConfig.walletRefundEnabled
  ) {
    throw createError(
      "Wallet refund integration is not enabled",
      409,
    );
  }

  // Validate Original Payment Refund

  if (refundMethod === REFUND_METHOD.ORIGINAL_PAYMENT) {
    validateRefundConsent({
      order: existingOrder,
      refundMethod,
    });
  }

  // Handle Simulated Wallet Refund

  if (refundMethod === REFUND_METHOD.WALLET) {
    const isCOD =
      existingOrder.paymentMethod === PAYMENT_METHOD.COD;

    const isRazorpay =
      existingOrder.paymentMethod === PAYMENT_METHOD.RAZORPAY;

    // Validate Payment Method

    if (!isCOD && !isRazorpay) {
      throw createError(
        "Unsupported wallet refund payment method",
        409,
      );
    }

    // Validate Environment

    const isAllowed = isCOD
      ? isSandboxPaymentEnabled() || isDemoWalletEnabled()
      : isSandboxPaymentEnabled();

    if (!isAllowed) {
      throw createError(
        "Wallet refunds are restricted to sandbox testing",
        403,
      );
    }

    // Validate Wallet Refund Confirmation

    if (refundConfirmed !== true) {
      throw createError(
        "Simulated wallet refund must be confirmed",
      );
    }

    // Process Wallet Refund
    // Customer consent must be validated inside the transaction.

    return await processWalletRefund({
      orderId,
      adminId,
      customerConsentConfirmed,
      note: normalizedNote,
    });
  }

  // Handle Razorpay Test Refund

  if (
    existingOrder.paymentMethod === PAYMENT_METHOD.RAZORPAY
  ) {
    const payments = await Payment.find({
      order: existingOrder._id,
      user: existingOrder.user,
      method: PAYMENT_METHOD.RAZORPAY,
      status: PAYMENT_STATUS.REFUND_PENDING,
    })
      .select("providerMode")
      .limit(2)
      .lean();

    if (payments.length !== 1) {
      throw createError(
        "Unable to identify a unique refundable payment",
        409,
      );
    }

    // Validate Payment Provider

    if (
      payments[0].providerMode !== PAYMENT_PROVIDER_MODE.TEST
    ) {
      throw createError(
        "Unsupported refund payment provider",
        409,
      );
    }

    // Process Razorpay Test Refund

    return await processTestRefund({
      orderId,
      adminId,
      note: normalizedNote,
    });
  }

  // Validate COD Payment Method

  if (existingOrder.paymentMethod !== PAYMENT_METHOD.COD) {
    throw createError("Unsupported refund method", 409);
  }

  // Start COD Refund Transaction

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

        // Validate COD Payment Method

        if (order.paymentMethod !== PAYMENT_METHOD.COD) {
          throw createError("Unsupported refund method", 409);
        }

        // Validate Refund Eligibility

        const isReturned =
          order.orderStatus === ORDER_STATUS.RETURNED &&
          order.returnRequest?.status ===
            RETURN_STATUS.COMPLETED;

        const isCancelled =
          order.orderStatus === ORDER_STATUS.CANCELLED;

        if (!isReturned && !isCancelled) {
          throw createError(
            "Order is not eligible for refund",
            409,
          );
        }

        // Prevent Duplicate Refund

        if (order.paymentStatus === PAYMENT_STATUS.REFUNDED) {
          throw createError("Order is already refunded", 409);
        }

        // Validate Pending Refund

        if (
          order.paymentStatus !== PAYMENT_STATUS.REFUND_PENDING
        ) {
          throw createError("No pending refund found", 409);
        }

        // Revalidate Refund Method Inside Transaction

        validateRefundConsent({
          order,
          refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
        });

        // Find Associated COD Payment

        const payments = await Payment.find({
          order: order._id,
          user: order.user,
          method: PAYMENT_METHOD.COD,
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

        // Validate Refund Status

        if (payment.refund?.status !== REFUND_STATUS.PENDING) {
          throw createError("Invalid refund status", 409);
        }

        // Validate Existing Refund Method

        if (
          payment.refund?.method &&
          payment.refund.method !== REFUND_METHOD.ORIGINAL_PAYMENT
        ) {
          throw createError("Refund method conflict", 409);
        }

        // Validate Refund Amount

        if (
          payment.amount !== order.pricing.totalAmount ||
          payment.currency !== order.pricing.currency ||
          payment.refund.amount !== payment.amount ||
          !Number.isSafeInteger(payment.refund.amount) ||
          payment.refund.amount < 0
        ) {
          throw createError("Refund amount mismatch", 409);
        }

        // Validate Manual Refund Confirmation

        if (refundConfirmed !== true) {
          throw createError("Manual refund must be confirmed");
        }

        // Validate Manual Refund Note

        if (!normalizedNote) {
          throw createError(
            "Manual refund reference or note is required",
          );
        }

        const now = new Date();

        // Update Refund Details

        payment.refund.status = REFUND_STATUS.PROCESSED;

        payment.refund.method = REFUND_METHOD.ORIGINAL_PAYMENT;

        payment.refund.processedAt = now;

        // Update Payment Status

        payment.status = PAYMENT_STATUS.REFUNDED;

        // Update Payment History

        payment.statusHistory.push({
          status: PAYMENT_STATUS.REFUNDED,

          note: `Manual COD refund confirmed by admin ${adminId}: ${normalizedNote}`.slice(
            0,
            500,
          ),

          changedAt: now,
        });

        // Synchronize Order Payment Status

        order.paymentStatus = PAYMENT_STATUS.REFUNDED;

        // Save Payment and Order

        await payment.save({ session });

        await order.save({ session });

        // Return Refund Result

        return {
          message: "Manual refund recorded successfully",

          orderId: order._id,

          orderStatus: order.orderStatus,

          paymentStatus: order.paymentStatus,

          refundStatus: payment.refund.status,

          refundMethod: payment.refund.method,

          refundAmount: payment.refund.amount,

          currency: payment.currency,

          processedAt: now,

          isMockRefund: false,

          isSimulatedRefund: false,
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