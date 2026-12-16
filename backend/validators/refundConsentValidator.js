import { REFUND_METHOD } from "../constants/refundConstants.js";

// Validate Customer Refund Consent

export const validateRefundConsent = ({
  order,
  refundMethod,
}) => {
  const createError = (message) => {
    const error = new Error(message);

    error.statusCode = 409;

    return error;
  };

  if (!order) {
    throw createError("Order information is required");
  }

  if (!Object.values(REFUND_METHOD).includes(refundMethod)) {
    throw createError("Invalid refund method");
  }

  const savedMethod = order.refundPreference?.method;

  // Maintain Backward Compatibility for Existing Orders

  const preferredMethod =
    savedMethod ?? REFUND_METHOD.ORIGINAL_PAYMENT;

  // Validate Stored Refund Preference

  if (!Object.values(REFUND_METHOD).includes(preferredMethod)) {
    throw createError("Invalid stored refund preference");
  }

  // Prevent Refund Method Modification

  if (refundMethod !== preferredMethod) {
    throw createError(
      "Refund method does not match the customer's preference",
    );
  }

  // Require Explicit Customer Consent for Wallet Refund

  if (refundMethod === REFUND_METHOD.WALLET) {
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
  }

  return preferredMethod;
};