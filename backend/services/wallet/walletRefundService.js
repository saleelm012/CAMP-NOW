import { creditWallet } from "./walletCreditService.js";

import {
  WALLET_TRANSACTION_SOURCE,
  WALLET_CURRENCY,
} from "../../constants/walletConstants.js";

import {
  ORDER_STATUS,
  RETURN_STATUS,
  PAYMENT_STATUS,
  REFUND_STATUS,
} from "../../constants/orderConstants.js";

// Create Service Error

const createError = (message, statusCode = 409) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Refund Order Amount To Customer Wallet

export const refundToWallet = async ({
  order,
  payment,
  session,
}) => {
  // Require Active Transaction

  if (!session?.inTransaction()) {
    throw createError(
      "Active database transaction required",
      500,
    );
  }

  // Validate Order and Payment

  if (!order || !payment) {
    throw createError(
      "Order and payment are required",
      500,
    );
  }

  if (
    String(payment.order) !== String(order._id) ||
    String(payment.user) !== String(order.user) ||
    payment.method !== order.paymentMethod
  ) {
    throw createError(
      "Order and payment mismatch",
      409,
    );
  }

  // Validate Refund Eligibility

  const isCancelled =
    order.orderStatus === ORDER_STATUS.CANCELLED;

  const isReturned =
    order.orderStatus === ORDER_STATUS.RETURNED &&
    order.returnRequest?.status === RETURN_STATUS.COMPLETED;

  if (!isCancelled && !isReturned) {
    throw createError(
      "Order is not eligible for wallet refund",
      409,
    );
  }

  // Validate Refund Status

  if (
    order.paymentStatus !== PAYMENT_STATUS.REFUND_PENDING ||
    payment.status !== PAYMENT_STATUS.REFUND_PENDING ||
    payment.refund?.status !== REFUND_STATUS.PENDING
  ) {
    throw createError(
      "No eligible pending refund found",
      409,
    );
  }

  // Validate Refund Amount

  const amount = payment.refund.amount;

  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    amount !== payment.amount ||
    amount !== order.pricing.totalAmount ||
    payment.currency !== WALLET_CURRENCY ||
    payment.currency !== order.pricing.currency
  ) {
    throw createError(
      "Wallet refund amount mismatch",
      409,
    );
  }

  // Generate Unique Refund Reference

  const referenceId = `refund:${order._id}`;

  // Credit Wallet

  return await creditWallet({
    userId: order.user,
    amount,
    source: WALLET_TRANSACTION_SOURCE.REFUND,
    orderId: order._id,
    referenceId,
    description: `Refund for order ${order.orderId}`,
    session,
  });
};