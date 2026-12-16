import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";
import refundConfig from "../../config/refund.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
  REFUND_STATUS,
} from "../../constants/orderConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import { REFUND_REQUEST_STATE } from "../../constants/refundConstants.js";

import { validateRefundPreference } from "../../validators/refundPreferenceValidator.js";

import { releaseOrderStock } from "./orderInventory.js";

// Create Service Error

const createError = (message, statusCode = 409) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Cancel Confirmed Paid Test Order

export const cancelPaidOrder = async ({
  existingOrder,
  userId,
  cancellationReason,
  refundMethod,
  session,
}) => {
  // Validate Active Transaction

  if (!session?.inTransaction()) {
    throw createError(
      "Paid order cancellation requires an active transaction",
      500,
    );
  }

  // Restrict Cancellation to Test Environment

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw createError("Paid order cancellation is restricted to test mode");
  }

  // Validate Order Ownership

  if (!existingOrder || String(existingOrder.user) !== String(userId)) {
    throw createError("Order not found", 404);
  }

  // Validate Cancellation Reason

  if (
    typeof cancellationReason !== "string" ||
    cancellationReason.trim().length === 0 ||
    cancellationReason.trim().length > 500
  ) {
    throw createError("Invalid cancellation reason", 400);
  }

  // Validate Order State

  if (
    existingOrder.orderStatus !== ORDER_STATUS.CONFIRMED ||
    existingOrder.paymentMethod !== PAYMENT_METHOD.RAZORPAY ||
    existingOrder.paymentStatus !== PAYMENT_STATUS.PAID ||
    existingOrder.inventoryStatus !== INVENTORY_STATUS.DEDUCTED
  ) {
    throw createError("This paid order cannot be cancelled");
  }

  // Find Associated Payment

  const payments = await Payment.find({
    order: existingOrder._id,
    user: userId,
    method: PAYMENT_METHOD.RAZORPAY,
    status: PAYMENT_STATUS.PAID,
  })
    .limit(2)
    .session(session);

  // Validate Unique Payment

  if (payments.length !== 1) {
    throw createError("Unable to identify a unique paid payment");
  }

  const payment = payments[0];

  // Validate Payment Provider

  if (
    payment.providerMode !== PAYMENT_PROVIDER_MODE.TEST ||
    payment.attemptNumber !== 1
  ) {
    throw createError("Unsupported payment provider");
  }

  // Validate Verified Payment

  if (
    !payment.razorpayOrderId ||
    !payment.razorpayPaymentId ||
    !payment.verifiedAt ||
    !payment.paidAt
  ) {
    throw createError("Payment verification is incomplete");
  }

  // Validate Existing Refund State

  if (
    payment.refund?.status !== REFUND_STATUS.NONE ||
    payment.refund?.requestState !== REFUND_REQUEST_STATE.NOT_STARTED ||
    payment.refund?.requestId ||
    payment.refund?.razorpayRefundId ||
    payment.refund?.method
  ) {
    throw createError("Payment already contains refund information");
  }

  // Validate Payment Amount

  if (
    !Number.isSafeInteger(payment.amount) ||
    payment.amount <= 0 ||
    payment.amount !== existingOrder.pricing.totalAmount ||
    payment.currency !== existingOrder.pricing.currency ||
    payment.currency !== "INR"
  ) {
    throw createError("Order and payment amounts do not match");
  }

  // Validate Customer Refund Preference

  const selectedRefundMethod = validateRefundPreference({
    refundMethod,
    paymentMethod: existingOrder.paymentMethod,
    paymentStatus: existingOrder.paymentStatus,
    providerMode: payment.providerMode,
    walletRefundEnabled: refundConfig.walletRefundEnabled,
  });

  const now = new Date();

  // Atomically Cancel Paid Order

  const order = await Order.findOneAndUpdate(
    {
      _id: existingOrder._id,

      user: userId,

      orderStatus: ORDER_STATUS.CONFIRMED,

      paymentMethod: PAYMENT_METHOD.RAZORPAY,

      paymentStatus: PAYMENT_STATUS.PAID,

      inventoryStatus: INVENTORY_STATUS.DEDUCTED,
    },
    {
      $set: {
        orderStatus: ORDER_STATUS.CANCELLED,

        paymentStatus: PAYMENT_STATUS.REFUND_PENDING,

        inventoryStatus: INVENTORY_STATUS.RESTORED,

        reservationExpiresAt: null,

        "cancellation.reason": cancellationReason.trim(),

        "cancellation.cancelledAt": now,

        "cancellation.cancelledBy": userId,

        "refundPreference.method": selectedRefundMethod,

        "refundPreference.selectedAt": now,
      },

      $push: {
        statusHistory: {
          status: ORDER_STATUS.CANCELLED,

          changedBy: userId,

          note: "Paid test order cancelled by customer",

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
    throw createError("Order status has changed. Please refresh.");
  }

  // Restore Deducted Stock

  await releaseOrderStock(order.items, session);

  // Update Payment Status

  payment.status = PAYMENT_STATUS.REFUND_PENDING;

  // Initialize Pending Refund

  payment.refund.amount = payment.amount;

  payment.refund.status = REFUND_STATUS.PENDING;

  payment.refund.reason = cancellationReason.trim();

  payment.refund.requestedAt = now;

  payment.refund.requestState = REFUND_REQUEST_STATE.NOT_STARTED;

  // Update Payment History

  payment.statusHistory.push({
    status: PAYMENT_STATUS.REFUND_PENDING,

    note: "Refund requested for cancelled test order",

    changedAt: now,
  });

  // Save Payment

  await payment.save({ session });

  // Return Cancellation Result

  return {
    orderId: order._id,

    orderStatus: order.orderStatus,

    paymentStatus: order.paymentStatus,

    inventoryStatus: order.inventoryStatus,

    refundStatus: payment.refund.status,

    refundPreference: selectedRefundMethod,

    refundAmount: payment.refund.amount,

    currency: payment.currency,

    isAlreadyCancelled: false,
  };
};
