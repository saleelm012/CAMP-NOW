import { createCODOrder } from "../services/orderService.js";

import { createOnlineOrder } from "../services/onlineOrderService.js";

import { createWalletOrder } from "../services/walletOrderService.js";

import { recoverExistingOrder } from "../services/order/orderIdempotency.js";

import { findExistingReservation } from "../services/order/orderReservation.js";

import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  ORDER_STATUS,
  INVENTORY_STATUS,
} from "../constants/orderConstants.js";

import { ORDER_ERROR_CODES } from "../constants/orderErrorCodes.js";

import { getOnlinePaymentStatus } from "../services/payment/onlinePaymentStatusService.js";

import { getGatewayRetryAfter } from "../services/payment/gatewayRateLimiter.js";

// Handle Gateway Cooldown Without Changing Existing Order State

const handleGatewayRateLimit = (error, res) => {
  if (error.code !== "GATEWAY_RATE_LIMITED" || error.statusCode !== 429) {
    return false;
  }

  const retryAfter = Math.max(1, getGatewayRetryAfter());

  res.set("Retry-After", String(retryAfter));

  res.status(429).json({
    success: false,

    code: "GATEWAY_RATE_LIMITED",

    errorCode: "GATEWAY_RATE_LIMITED",

    message:
      "Payment gateway is temporarily unavailable. Please try again later.",

    retryAfter,
  });

  return true;
};

// Format Order Response

const formatOrderResponse = (order) => ({
  _id: order._id,

  orderId: order.orderId,

  orderStatus: order.orderStatus,

  paymentMethod: order.paymentMethod,

  paymentStatus: order.paymentStatus,

  inventoryStatus: order.inventoryStatus,

  reservationExpiresAt: order.reservationExpiresAt,

  pricing: order.pricing,

  createdAt: order.createdAt,
});

// Check Pending Online Payment

const requiresPayment = (order) =>
  order.paymentMethod === PAYMENT_METHOD.RAZORPAY &&
  order.paymentStatus === PAYMENT_STATUS.PENDING &&
  order.orderStatus === ORDER_STATUS.PENDING;

// Check Reservation Expiry

const isReservationExpired = (order) => {
  if (order.inventoryStatus !== INVENTORY_STATUS.RESERVED) {
    return false;
  }

  const expiresAt = order.reservationExpiresAt
    ? new Date(order.reservationExpiresAt).getTime()
    : NaN;

  return !Number.isFinite(expiresAt) || expiresAt <= Date.now();
};

// Place Order

export const placeOrder = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Get Order Request Data

    const { addressId, paymentMethod, idempotencyKey, checkoutFingerprint } =
      req.body ?? {};

    // Prepare Order Data

    const orderData = {
      userId,
      addressId,
      paymentMethod,
      idempotencyKey,
      checkoutFingerprint,
    };

    let result;

    // Select Payment Method

    switch (paymentMethod) {
      case PAYMENT_METHOD.COD:
        result = await createCODOrder(orderData);
        break;

      case PAYMENT_METHOD.RAZORPAY:
        result = await createOnlineOrder(orderData);
        break;

      case PAYMENT_METHOD.WALLET:
        result = await createWalletOrder(orderData);
        break;

      default:
        return res.status(400).json({
          message: "Invalid payment method",

          errorCode: ORDER_ERROR_CODES.INVALID_PAYMENT_METHOD,
        });
    }

    // Extract Order Result

    const { order, isExistingOrder } = result;

    const paymentRequired = requiresPayment(order);

    // Prepare Response Message

    let message;

    if (paymentRequired) {
      message = "Order created. Complete your payment.";
    } else if (isExistingOrder) {
      message = "Existing order retrieved successfully";
    } else {
      message = "Order placed successfully";
    }

    // Prepare Razorpay Test Payment Response

    const paymentRecord = result.payment;

    let payment = null;

    if (
      paymentRequired &&
      paymentRecord &&
      paymentRecord.providerMode === "test" &&
      paymentRecord.gatewayOrderStatus === "created" &&
      paymentRecord.razorpayOrderId &&
      process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
      Number.isSafeInteger(paymentRecord.amount) &&
      paymentRecord.amount > 0 &&
      paymentRecord.currency === "INR"
    ) {
      payment = {
        providerMode: "test",

        keyId: process.env.RAZORPAY_KEY_ID,

        razorpayOrderId: paymentRecord.razorpayOrderId,

        amount: paymentRecord.amount,

        currency: paymentRecord.currency,
      };
    }

    // Send Order Response

    return res.status(isExistingOrder ? 200 : 201).json({
      message,

      isExistingOrder,

      requiresPayment: paymentRequired,

      order: formatOrderResponse(order),

      payment,
    });
  } catch (error) {
    // Handle Gateway Rate Limit

    if (handleGatewayRateLimit(error, res)) return;

    // Handle Expected Order Errors

    if ([400, 401, 403, 404, 409, 503].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: error.errorCode || ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
      });
    }

    // Handle Unexpected Errors

    console.error("Place order error:", error);

    return res.status(500).json({
      message: "Unable to place order. Please try again.",

      errorCode: ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    });
  }
};

// Recover Existing Order

export const recoverOrder = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Get Idempotency Key

    const { idempotencyKey } = req.params;

    // Recover Existing Order

    const { found, order } = await recoverExistingOrder(userId, idempotencyKey);

    // Handle Order Not Found

    if (!found) {
      return res.status(200).json({
        message: "Order not found",

        found: false,

        requiresPayment: false,

        order: null,
      });
    }

    // Send Recovered Order Response

    return res.status(200).json({
      message: "Order recovered successfully",

      found: true,

      requiresPayment: requiresPayment(order),

      order: formatOrderResponse(order),
    });
  } catch (error) {
    // Handle Expected Errors

    if ([400, 401, 403, 404, 409, 503].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: error.errorCode || ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
      });
    }

    // Handle Unexpected Errors

    console.error("Recover order error:", error);

    return res.status(500).json({
      message: "Unable to confirm order status. Please try again.",

      errorCode: ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
    });
  }
};

// Get Active Reservation

export const getActiveReservation = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Find Existing Reservation

    const order = await findExistingReservation(userId);

    // Handle No Active Reservation

    if (!order) {
      return res.status(200).json({
        message: "No active reservation found",

        found: false,

        isExpired: false,

        requiresPayment: false,

        order: null,
      });
    }

    // Verify Existing Online Payment Reservation

    const { order: verifiedOrder, payment: verifiedPayment } =
      await getOnlinePaymentStatus({
        userId,

        orderId: order._id,
      });

    // Validate Reservation State

    if (
      verifiedOrder.inventoryStatus !== INVENTORY_STATUS.RESERVED ||
      !requiresPayment(verifiedOrder)
    ) {
      return res.status(200).json({
        message: "No active reservation found",

        found: false,

        isExpired: false,

        requiresPayment: false,

        order: null,
      });
    }

    // Check Reservation Expiry

    const isExpired = isReservationExpired(verifiedOrder);

    // Check Payment Requirement

    const paymentRequired =
      !isExpired &&
      verifiedOrder.inventoryStatus === INVENTORY_STATUS.RESERVED &&
      requiresPayment(verifiedOrder);

    // Send Reservation Response

    return res.status(200).json({
      message: isExpired
        ? "Payment reservation has expired"
        : "Active reservation found",

      found: true,

      isExpired,

      requiresPayment: paymentRequired,

      order: formatOrderResponse(verifiedOrder),

      payment: {
        providerMode: verifiedPayment.providerMode,
      },
    });
  } catch (error) {
    // Handle Expected Errors

    if ([400, 401, 403, 404, 409, 503].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: error.errorCode || ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
      });
    }

    // Handle Unexpected Errors

    console.error("Get active reservation error:", error);

    return res.status(500).json({
      message: "Unable to retrieve payment reservation. Please try again.",

      errorCode: ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
    });
  }
};

// Get Specific Order Payment Status

export const getPaymentStatus = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Get Order ID

    const { orderId } = req.params;

    // Retrieve Online Payment Status

    const { order } = await getOnlinePaymentStatus({
      userId,

      orderId,
    });

    // Check Reservation Expiry

    const isExpired = isReservationExpired(order);

    // Check Payment Requirement

    const paymentRequired =
      !isExpired &&
      order.inventoryStatus === INVENTORY_STATUS.RESERVED &&
      requiresPayment(order);

    // Send Payment Status Response

    return res.status(200).json({
      message: "Payment status retrieved successfully",

      found: true,

      isExpired,

      requiresPayment: paymentRequired,

      order: formatOrderResponse(order),
    });
  } catch (error) {
    // Handle Expected Errors

    if ([400, 401, 403, 404, 409, 503].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: error.errorCode || ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
      });
    }

    // Handle Unexpected Errors

    console.error("Get payment status error:", error);

    return res.status(500).json({
      message: "Unable to retrieve payment status. Please try again.",

      errorCode: ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
    });
  }
};
