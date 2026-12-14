import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import { PAYMENT_METHOD } from "../../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../../constants/paymentGatewayConstants.js";

import { verifyRazorpaySignature } from "./verifyRazorpaySignature.js";

import { reconcileCapturedPayment } from "./capturedPaymentReconciliationService.js";

import paymentConfig from "../../config/payment.js";

const createPaymentError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const verifyTestPayment = async ({
  orderId,
  userId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  // Validate request identifiers.

  if (!mongoose.isValidObjectId(orderId) || !mongoose.isValidObjectId(userId)) {
    throw createPaymentError("Invalid order information");
  }

  // Allow verification only in Razorpay Test Mode

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST ||
    !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw createPaymentError("Test payment verification is unavailable.", 503);
  }

  // Verify checkout signature before reconciliation.

  const validSignature = verifyRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
  });

  if (!validSignature) {
    throw createPaymentError("Invalid payment signature");
  }

  // Verify authenticated order ownership.

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
    paymentMethod: PAYMENT_METHOD.RAZORPAY,
  })
    .select("_id")
    .lean();

  if (!order) {
    throw createPaymentError("Order not found", 404);
  }

  // Verify local gateway order mapping.

  const payment = await Payment.findOne({
    order: order._id,
    user: userId,
    method: PAYMENT_METHOD.RAZORPAY,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,
    razorpayOrderId,
    attemptNumber: 1,
  })
    .select("_id")
    .lean();

  if (!payment) {
    throw createPaymentError("Payment order mismatch", 409);
  }

  // Shared reconciliation independently fetches the
  // payment from Razorpay and validates its details.

  const result = await reconcileCapturedPayment({
    orderId: String(order._id),
    razorpayPaymentId,
  });

  if (result.requiresReview) {
    return {
      success: false,
      requiresReview: true,
      alreadyVerified: false,
      message:
        "Payment verification requires review. Please check your order status.",
      order: null,
    };
  }

  return {
    success: true,
    requiresReview: false,
    alreadyVerified: result.alreadyProcessed,
    message: result.alreadyProcessed
      ? "Payment already verified"
      : "Payment verified successfully",
    order: {
      _id: result.orderId,
    },
  };
};
