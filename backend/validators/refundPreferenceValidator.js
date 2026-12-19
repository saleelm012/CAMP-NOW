import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
} from "../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
} from "../constants/paymentGatewayConstants.js";

import {
  REFUND_METHOD,
} from "../constants/refundConstants.js";

import {
  isSandboxPaymentEnabled,
  isDemoWalletEnabled,
} from "../config/sandboxPayment.js";

// Create Validation Error

const createError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Validate Customer Refund Preference

export const validateRefundPreference = ({
  refundMethod,
  paymentMethod,
  paymentStatus,
  providerMode,
  walletRefundEnabled = false,
}) => {
  // Validate Refund Method

  if (
    refundMethod !== undefined &&
    !Object.values(REFUND_METHOD).includes(refundMethod)
  ) {
    throw createError("Invalid refund method");
  }

  const selectedMethod =
    refundMethod ?? REFUND_METHOD.ORIGINAL_PAYMENT;

  // Original Payment Refund

  if (selectedMethod === REFUND_METHOD.ORIGINAL_PAYMENT) {
    return selectedMethod;
  }

  // Validate Wallet Refund Availability

  if (walletRefundEnabled !== true) {
    throw createError(
      "Wallet refund is currently unavailable",
      409,
    );
  }

  // Validate Paid Status

  if (paymentStatus !== PAYMENT_STATUS.PAID) {
    throw createError(
      "Only paid orders are eligible for wallet refunds",
      409,
    );
  }

  // COD Wallet Refund

  if (paymentMethod === PAYMENT_METHOD.COD) {
    if (
      !isSandboxPaymentEnabled() &&
      !isDemoWalletEnabled()
    ) {
      throw createError(
        "COD wallet refunds are unavailable in this environment",
        409,
      );
    }

    return selectedMethod;
  }

  // Validate Razorpay Payment Method

  if (paymentMethod !== PAYMENT_METHOD.RAZORPAY) {
    throw createError(
      "Wallet refund is unavailable for this payment method",
    );
  }

  // Restrict Razorpay Wallet Refund

  if (
    !isSandboxPaymentEnabled() ||
    process.env.PAYMENT_MODE !== "test"
  ) {
    throw createError(
      "Wallet refund is unavailable in this environment",
      409,
    );
  }

  // Validate Razorpay Provider

  if (providerMode !== PAYMENT_PROVIDER_MODE.TEST) {
    throw createError(
      "Only simulated test payments support wallet refunds",
    );
  }

  return selectedMethod;
};