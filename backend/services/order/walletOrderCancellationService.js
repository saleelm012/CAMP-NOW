import { randomUUID } from "node:crypto";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
  REFUND_STATUS,
} from "../../constants/orderConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import {
  REFUND_METHOD,
  REFUND_REQUEST_STATE,
} from "../../constants/refundConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { createOrderError } from "./orderValidation.js";

import { releaseOrderStock } from "./orderInventory.js";

import { refundToWallet } from "../wallet/walletRefundService.js";

// Cancel Confirmed Wallet Order

export const cancelWalletOrder = async ({
  existingOrder,
  userId,
  cancellationReason,
  refundMethod,
  session,
}) => {
  // Validate Active Transaction

  if (!session?.inTransaction()) {
    throw createOrderError(
      "Wallet cancellation requires an active transaction",
      500,
    );
  }

  // Restrict Wallet Cancellation to Test Environment

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw createOrderError(
      "Wallet cancellation is restricted to test mode",
      403,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  // Validate Order Ownership

  if (!existingOrder || String(existingOrder.user) !== String(userId)) {
    throw createOrderError(
      "Order not found",
      404,
      ORDER_ERROR_CODES.ORDER_NOT_FOUND,
    );
  }

  // Validate Cancellation Reason

  if (
    typeof cancellationReason !== "string" ||
    cancellationReason.trim().length === 0 ||
    cancellationReason.trim().length > 500
  ) {
    throw createOrderError(
      "Invalid cancellation reason",
      400,
      ORDER_ERROR_CODES.INVALID_CANCELLATION_REASON,
    );
  }

  const normalizedReason = cancellationReason.trim();

  // Validate Refund Method

  if (refundMethod !== undefined && refundMethod !== REFUND_METHOD.WALLET) {
    throw createOrderError(
      "Wallet orders must be refunded to the wallet",
      409,
      ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
    );
  }

  // Validate Order State

  if (
    existingOrder.orderStatus !== ORDER_STATUS.CONFIRMED ||
    existingOrder.paymentMethod !== PAYMENT_METHOD.WALLET ||
    existingOrder.paymentStatus !== PAYMENT_STATUS.PAID ||
    existingOrder.inventoryStatus !== INVENTORY_STATUS.DEDUCTED
  ) {
    throw createOrderError(
      "This wallet order cannot be cancelled",
      409,
      ORDER_ERROR_CODES.ORDER_NOT_CANCELLABLE,
    );
  }

  // Find Associated Wallet Payment

  const payments = await Payment.find({
    order: existingOrder._id,
    user: userId,
    method: PAYMENT_METHOD.WALLET,
    status: PAYMENT_STATUS.PAID,
  })
    .limit(2)
    .session(session);

  // Validate Unique Payment

  if (payments.length !== 1) {
    throw createOrderError(
      "Unable to identify a unique wallet payment",
      409,
      ORDER_ERROR_CODES.PAYMENT_NOT_FOUND,
    );
  }

  const payment = payments[0];

  // Validate Wallet Payment State

  if (
    payment.attemptNumber !== 1 ||
    !payment.paidAt ||
    payment.razorpayOrderId ||
    payment.razorpayPaymentId
  ) {
    throw createOrderError(
      "Invalid wallet payment state",
      409,
      ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
    );
  }

  // Validate Existing Refund State

  if (
    payment.refund?.status !== REFUND_STATUS.NONE ||
    payment.refund?.requestState !== REFUND_REQUEST_STATE.NOT_STARTED ||
    payment.refund?.requestId ||
    payment.refund?.razorpayRefundId ||
    payment.refund?.method
  ) {
    throw createOrderError(
      "Payment already contains refund information",
      409,
      ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
    );
  }

  // Validate Payment Amount

  if (
    !Number.isSafeInteger(payment.amount) ||
    payment.amount <= 0 ||
    payment.amount !== existingOrder.pricing.totalAmount ||
    payment.currency !== existingOrder.pricing.currency ||
    payment.currency !== "INR"
  ) {
    throw createOrderError(
      "Order and payment amounts do not match",
      409,
      ORDER_ERROR_CODES.PAYMENT_AMOUNT_MISMATCH,
    );
  }

  const now = new Date();

  const refundRequestId = randomUUID();

  // Atomically Cancel Wallet Order

  const order = await Order.findOneAndUpdate(
    {
      _id: existingOrder._id,

      user: userId,

      orderStatus: ORDER_STATUS.CONFIRMED,

      paymentMethod: PAYMENT_METHOD.WALLET,

      paymentStatus: PAYMENT_STATUS.PAID,

      inventoryStatus: INVENTORY_STATUS.DEDUCTED,
    },
    {
      $set: {
        orderStatus: ORDER_STATUS.CANCELLED,

        paymentStatus: PAYMENT_STATUS.REFUND_PENDING,

        inventoryStatus: INVENTORY_STATUS.RESTORED,

        reservationExpiresAt: null,

        "cancellation.reason": normalizedReason,

        "cancellation.cancelledAt": now,

        "cancellation.cancelledBy": userId,

        "refundPreference.method": REFUND_METHOD.WALLET,

        "refundPreference.selectedAt": now,
      },

      $push: {
        statusHistory: {
          status: ORDER_STATUS.CANCELLED,

          changedBy: userId,

          note: "Wallet order cancelled by customer",

          changedAt: now,
        },
      },

      $inc: {
        __v: 1,
      },
    },
    {
      session,

      returnDocument: "after",

      runValidators: true,
    },
  );

  // Validate Order Update

  if (!order) {
    throw createOrderError(
      "Order status has changed. Please refresh.",
      409,
      ORDER_ERROR_CODES.ORDER_NOT_CANCELLABLE,
    );
  }

  // Restore Deducted Stock

  await releaseOrderStock(order.items, session);

  // Initialize Pending Refund

  payment.status = PAYMENT_STATUS.REFUND_PENDING;

  payment.refund.amount = payment.amount;

  payment.refund.status = REFUND_STATUS.PENDING;

  payment.refund.reason = normalizedReason;

  payment.refund.method = REFUND_METHOD.WALLET;

  payment.refund.requestId = refundRequestId;

  payment.refund.requestedAt = now;

  payment.refund.requestState = REFUND_REQUEST_STATE.NOT_STARTED;

  // Add Pending Refund History

  payment.statusHistory.push({
    status: PAYMENT_STATUS.REFUND_PENDING,

    note: "Wallet refund initiated for cancelled order",

    changedAt: now,
  });

  // Credit Refund to Customer Wallet

  const refundResult = await refundToWallet({
    order,
    payment,
    session,
  });

  // Prevent Inconsistent Duplicate Refund

  if (refundResult?.alreadyProcessed) {
    throw createOrderError(
      "Wallet refund has already been processed",
      409,
      ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
    );
  }

  const processedAt = new Date();

  // Complete Payment Refund

  payment.status = PAYMENT_STATUS.REFUNDED;

  payment.refund.status = REFUND_STATUS.PROCESSED;

  payment.refund.requestState = REFUND_REQUEST_STATE.COMPLETED;

  payment.refund.processedAt = processedAt;

  // Add Completed Refund History

  payment.statusHistory.push({
    status: PAYMENT_STATUS.REFUNDED,

    note: "Refund credited to customer wallet",

    changedAt: processedAt,
  });

  // Save Payment

  await payment.save({ session });

  // Update Order Payment Status

  order.paymentStatus = PAYMENT_STATUS.REFUNDED;

  await order.save({ session });

  // Return Cancellation Result

  return {
    orderId: order._id,

    orderStatus: order.orderStatus,

    paymentStatus: order.paymentStatus,

    inventoryStatus: order.inventoryStatus,

    refundStatus: payment.refund.status,

    refundPreference: REFUND_METHOD.WALLET,

    refundAmount: payment.refund.amount,

    currency: payment.currency,

    isAlreadyCancelled: false,
  };
};
