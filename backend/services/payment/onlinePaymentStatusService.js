import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import { PAYMENT_METHOD } from "../../constants/orderConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import { createOrderError } from "../order/orderValidation.js";

// Read-only Payment Status Lookup

export const getOnlinePaymentStatus = async ({ userId, orderId }) => {
  // Validate Environment and Payment Mode

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw createOrderError(
      "Online payment status is unavailable in this environment.",
      503,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  // Validate Order ID

  if (!mongoose.isObjectIdOrHexString(orderId)) {
    throw createOrderError(
      "Invalid order ID",
      400,
      ORDER_ERROR_CODES.INVALID_ORDER_ID,
    );
  }

  // Find Customer Order

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
    paymentMethod: PAYMENT_METHOD.RAZORPAY,
  }).lean();

  if (!order) {
    throw createOrderError(
      "Order not found",
      404,
      ORDER_ERROR_CODES.ORDER_NOT_FOUND,
    );
  }

  // Find Razorpay Test Payment

  const payment = await Payment.findOne({
    order: order._id,
    user: userId,
    method: PAYMENT_METHOD.RAZORPAY,
    attemptNumber: 1,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
  }).lean();

  if (!payment) {
    throw createOrderError(
      "Payment information is unavailable",
      404,
      ORDER_ERROR_CODES.PAYMENT_NOT_FOUND,
    );
  }

  // Return Order and Payment Status

  return { order, payment };
};