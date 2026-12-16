import { ORDER_ERROR_CODES } from "../constants/orderErrorCodes";

// Order Error Types

export const ORDER_ERROR_TYPES = Object.freeze({
  CORRECTABLE: "CORRECTABLE",
  AUTH_REQUIRED: "AUTH_REQUIRED",
  CONFLICT: "CONFLICT",
  ACTIVE_RESERVATION: "ACTIVE_RESERVATION",
  RATE_LIMITED: "RATE_LIMITED",
  UNCERTAIN: "UNCERTAIN",
});

// Correctable Order Errors

const CORRECTABLE_ERRORS = new Set([
  ORDER_ERROR_CODES.INVALID_ADDRESS_ID,
  ORDER_ERROR_CODES.INVALID_PAYMENT_METHOD,
  ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
  ORDER_ERROR_CODES.ADDRESS_NOT_FOUND,
  ORDER_ERROR_CODES.EMPTY_CART,
  ORDER_ERROR_CODES.CART_CHANGED,
  ORDER_ERROR_CODES.PRODUCT_UNAVAILABLE,
  ORDER_ERROR_CODES.INSUFFICIENT_STOCK,
  ORDER_ERROR_CODES.STOCK_UNAVAILABLE,
  ORDER_ERROR_CODES.INSUFFICIENT_WALLET_BALANCE,
  ORDER_ERROR_CODES.WALLET_BALANCE_CHANGED,
]);

// Checkout Refresh Errors

const CHECKOUT_REFRESH_ERRORS = new Set([
  ORDER_ERROR_CODES.ADDRESS_NOT_FOUND,
  ORDER_ERROR_CODES.EMPTY_CART,
  ORDER_ERROR_CODES.CART_CHANGED,
  ORDER_ERROR_CODES.PRODUCT_UNAVAILABLE,
  ORDER_ERROR_CODES.INSUFFICIENT_STOCK,
  ORDER_ERROR_CODES.STOCK_UNAVAILABLE,
]);

// Wallet Refresh Errors

const WALLET_REFRESH_ERRORS = new Set([
  ORDER_ERROR_CODES.INSUFFICIENT_WALLET_BALANCE,
  ORDER_ERROR_CODES.WALLET_BALANCE_CHANGED,
]);

// Classify Order Error

export const classifyOrderError = (error) => {
  const status = error?.response?.status;

  const data = error?.response?.data;

  const errorCode =
    data?.errorCode ||
    data?.code ||
    ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR;

  const message =
    data?.message ||
    "Unable to confirm your order status. Please try again.";

  const result = {
    status,
    errorCode,
    message,
    type: ORDER_ERROR_TYPES.UNCERTAIN,
    shouldRefreshCheckout: false,
    shouldRefreshWallet: false,
  };

  // Rate Limit

  if (status === 429) {
    const rawRetryAfter =
      data?.retryAfter ??
      error?.response?.headers?.["retry-after"];

    const seconds = Number(rawRetryAfter);

    return {
      ...result,

      type: ORDER_ERROR_TYPES.RATE_LIMITED,

      message:
        data?.message ||
        "Payment gateway is temporarily unavailable. Please try again later.",

      retryAfter:
        Number.isFinite(seconds) && seconds > 0
          ? Math.ceil(seconds)
          : null,
    };
  }

  // Network Errors and Server Errors

  if (!status || status >= 500) {
    return result;
  }

  // Authentication and Account Errors

  if (
    status === 401 ||
    status === 403 ||
    errorCode === ORDER_ERROR_CODES.CUSTOMER_UNAVAILABLE
  ) {
    return {
      ...result,
      type: ORDER_ERROR_TYPES.AUTH_REQUIRED,
    };
  }

  // Idempotency Conflict

  if (
    status === 409 &&
    errorCode === ORDER_ERROR_CODES.IDEMPOTENCY_CONFLICT
  ) {
    return {
      ...result,
      type: ORDER_ERROR_TYPES.CONFLICT,
    };
  }

  // Active Payment Reservation Conflict

  if (
    status === 409 &&
    errorCode === ORDER_ERROR_CODES.ACTIVE_RESERVATION_EXISTS
  ) {
    return {
      ...result,
      type: ORDER_ERROR_TYPES.ACTIVE_RESERVATION,
    };
  }

  // Correctable Business Errors

  if (
    [400, 404, 409].includes(status) &&
    CORRECTABLE_ERRORS.has(errorCode)
  ) {
    return {
      ...result,

      type: ORDER_ERROR_TYPES.CORRECTABLE,

      shouldRefreshCheckout:
        CHECKOUT_REFRESH_ERRORS.has(errorCode),

      shouldRefreshWallet:
        WALLET_REFRESH_ERRORS.has(errorCode),
    };
  }

  return result;
};