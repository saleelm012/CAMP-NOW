import { REFUND_METHOD } from "../constants/refundConstants.js";
import { PAYMENT_METHOD } from "../constants/orderConstants.js";

// Create Validation Error

const createError = (message) => {
  const error = new Error(message);

  error.statusCode = 409;

  return error;
};

// Validate Refund Method And Customer Consent

export const validateRefundConsent = ({
  order,
  refundMethod,
}) => {
  // Validate Order

  if (!order) {
    throw createError("Order information is required");
  }

  // Validate Refund Method

  if (!Object.values(REFUND_METHOD).includes(refundMethod)) {
    throw createError("Invalid refund method");
  }

  // Wallet Payments Must Be Refunded To Wallet

  if (
    order.paymentMethod === PAYMENT_METHOD.WALLET &&
    refundMethod !== REFUND_METHOD.WALLET
  ) {
    throw createError(
      "Wallet payments must be refunded to wallet",
    );
  }

  // Original Payment Refund

  if (refundMethod === REFUND_METHOD.ORIGINAL_PAYMENT) {
    return refundMethod;
  }

  // Validate Customer Consent For Wallet Refund

  const savedMethod = order.refundPreference?.method;

  const selectedAt = order.refundPreference?.selectedAt;

  const selectedTime = selectedAt
    ? new Date(selectedAt).getTime()
    : NaN;

  if (
    savedMethod !== REFUND_METHOD.WALLET ||
    !Number.isFinite(selectedTime) ||
    selectedTime > Date.now()
  ) {
    throw createError(
      "Valid customer consent is required for wallet refund",
    );
  }

  return refundMethod;
};