import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
} from "../../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../../constants/paymentGatewayConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { createOrderError } from "../order/orderValidation.js";

import { releaseOrderStock } from "../order/orderInventory.js";

// Cancel Pending Test Payment

export const cancelPendingTestPayment = async ({
  existingOrder,
  userId,
  cancellationReason,
  session,
}) => {
  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw createOrderError(
      "Test payment cancellation is unavailable",
      503,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  const now = new Date();

  // Atomically Cancel Payment Before Gateway Order Creation

  const payment = await Payment.findOneAndUpdate(
    {
      order: existingOrder._id,
      user: userId,
      method: PAYMENT_METHOD.RAZORPAY,
      providerMode: PAYMENT_PROVIDER_MODE.TEST,
      attemptNumber: 1,
      status: PAYMENT_STATUS.PENDING,
      gatewayOrderStatus: GATEWAY_ORDER_STATUS.NOT_STARTED,
      razorpayOrderId: { $exists: false },
      razorpayPaymentId: { $exists: false },
    },
    {
      $set: {
        status: PAYMENT_STATUS.CANCELLED,
      },
      $push: {
        statusHistory: {
          status: PAYMENT_STATUS.CANCELLED,
          note: "Test payment cancelled before gateway order creation",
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

  if (!payment) {
    throw createOrderError(
      "Payment cannot be safely cancelled. Please check payment status.",
      409,
      ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
    );
  }

  // Cancel Pending Order

  const order = await Order.findOneAndUpdate(
    {
      _id: existingOrder._id,
      user: userId,
      paymentMethod: PAYMENT_METHOD.RAZORPAY,
      orderStatus: ORDER_STATUS.PENDING,
      paymentStatus: PAYMENT_STATUS.PENDING,
      inventoryStatus: INVENTORY_STATUS.RESERVED,
    },
    {
      $set: {
        orderStatus: ORDER_STATUS.CANCELLED,
        paymentStatus: PAYMENT_STATUS.CANCELLED,
        inventoryStatus: INVENTORY_STATUS.RELEASED,
        reservationExpiresAt: null,
        "cancellation.reason": cancellationReason,
        "cancellation.cancelledAt": now,
        "cancellation.cancelledBy": userId,
      },
      $push: {
        statusHistory: {
          status: ORDER_STATUS.CANCELLED,
          changedBy: userId,
          note: "Pending test payment cancelled by customer",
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

  if (!order) {
    throw createOrderError(
      "Order reservation is no longer available",
      409,
      ORDER_ERROR_CODES.INVALID_RESERVATION_STATE,
    );
  }

  // Release Reserved Stock

  await releaseOrderStock(order.items, session);

  return {
    orderId: order._id,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    inventoryStatus: order.inventoryStatus,
    isAlreadyCancelled: false,
  };
};
