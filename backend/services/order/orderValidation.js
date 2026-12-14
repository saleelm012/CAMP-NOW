import { validateId } from "../cart/cartValidation.js";

import { PAYMENT_METHOD } from "../../constants/orderConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

// Create Order Error

export const createOrderError = (
  message,
  statusCode,
  errorCode = ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  error.errorCode = errorCode;

  return error;
};

// Validate Payment Method

export const validatePaymentMethod = (paymentMethod) => {
  if (!Object.values(PAYMENT_METHOD).includes(paymentMethod)) {
    throw createOrderError(
      "Invalid payment method",
      400,
      ORDER_ERROR_CODES.INVALID_PAYMENT_METHOD,
    );
  }
};

// Validate Idempotency Key

export const validateIdempotencyKey = (idempotencyKey) => {
  if (
    typeof idempotencyKey !== "string" ||
    idempotencyKey.length < 16 ||
    idempotencyKey.length > 128 ||
    !/^[a-zA-Z0-9_-]+$/.test(idempotencyKey)
  ) {
    throw createOrderError(
      "Invalid idempotency key",
      400,
      ORDER_ERROR_CODES.INVALID_IDEMPOTENCY_KEY,
    );
  }
};

// Validate Checkout Fingerprint

export const validateCheckoutFingerprint = (checkoutFingerprint) => {
  if (
    typeof checkoutFingerprint !== "string" ||
    !/^[a-f0-9]{64}$/.test(checkoutFingerprint)
  ) {
    throw createOrderError(
      "Invalid checkout details. Please refresh checkout.",
      400,
      ORDER_ERROR_CODES.CART_CHANGED,
    );
  }
};

// Validate Create Order Request

export const validateCreateOrderRequest = ({
  userId,
  addressId,
  paymentMethod,
  idempotencyKey,
  checkoutFingerprint,
}) => {
  try {
    validateId(userId, "user ID");
  } catch (error) {
    if (error.statusCode !== 400) {
      throw error;
    }

    throw createOrderError(
      error.message,
      400,
      ORDER_ERROR_CODES.INVALID_USER_ID,
    );
  }

  try {
    validateId(addressId, "address ID");
  } catch (error) {
    if (error.statusCode !== 400) {
      throw error;
    }

    throw createOrderError(
      error.message,
      400,
      ORDER_ERROR_CODES.INVALID_ADDRESS_ID,
    );
  }

  validatePaymentMethod(paymentMethod);

  validateIdempotencyKey(idempotencyKey);

  validateCheckoutFingerprint(checkoutFingerprint);
};
