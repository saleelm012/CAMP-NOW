import mongoose from "mongoose";

import Order from "../../models/Order.js";

import {
  RETURN_STATUS,
  RETURNABLE_ORDER_STATUSES,
} from "../../constants/orderConstants.js";

import {
  RETURN_WINDOW_MS,
  MAX_RETURN_REASON_LENGTH,
} from "../../constants/returnConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { createOrderError } from "./orderValidation.js";

import { getCustomerSnapshot } from "./orderHelpers.js";

// Validate Return Reason

const validateReturnReason = (reason) => {
  if (typeof reason !== "string") {
    throw createOrderError(
      "Return reason is required",
      400,
      ORDER_ERROR_CODES.INVALID_RETURN_REASON,
    );
  }

  const normalizedReason = reason.trim();

  if (
    normalizedReason.length === 0 ||
    normalizedReason.length > MAX_RETURN_REASON_LENGTH
  ) {
    throw createOrderError(
      `Return reason must contain 1 to ${MAX_RETURN_REASON_LENGTH} characters`,
      400,
      ORDER_ERROR_CODES.INVALID_RETURN_REASON,
    );
  }

  return normalizedReason;
};

// Request Order Return

export const requestCustomerReturn = async ({ userId, orderId, reason }) => {
  // Validate Order ID

  if (!mongoose.isObjectIdOrHexString(orderId)) {
    throw createOrderError(
      "Invalid order ID",
      400,
      ORDER_ERROR_CODES.INVALID_ORDER_ID,
    );
  }

  const returnReason = validateReturnReason(reason);

  // Validate Customer

  await getCustomerSnapshot(userId);

  // Find Customer Order

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  })
    .select("orderStatus deliveredAt returnRequest")
    .lean();

  if (!order) {
    throw createOrderError(
      "Order not found",
      404,
      ORDER_ERROR_CODES.ORDER_NOT_FOUND,
    );
  }

  // Prevent Duplicate Return Requests

  if (order.returnRequest?.status !== RETURN_STATUS.NONE) {
    throw createOrderError(
      "A return request already exists for this order",
      409,
      ORDER_ERROR_CODES.RETURN_ALREADY_REQUESTED,
    );
  }

  // Validate Order Status

  if (!RETURNABLE_ORDER_STATUSES.includes(order.orderStatus)) {
    throw createOrderError(
      "Only delivered orders can be returned",
      409,
      ORDER_ERROR_CODES.ORDER_NOT_RETURNABLE,
    );
  }

  // Validate Delivery Date

  const now = new Date();

  const deliveredTime = order.deliveredAt
    ? new Date(order.deliveredAt).getTime()
    : NaN;

  if (!Number.isFinite(deliveredTime) || deliveredTime > now.getTime()) {
    throw createOrderError(
      "Invalid order delivery date",
      409,
      ORDER_ERROR_CODES.INVALID_DELIVERY_DATE,
    );
  }

  // Validate Return Window

  const returnDeadline = deliveredTime + RETURN_WINDOW_MS;

  if (now.getTime() > returnDeadline) {
    throw createOrderError(
      "The return window for this order has expired",
      409,
      ORDER_ERROR_CODES.RETURN_WINDOW_EXPIRED,
    );
  }

  // Submit Return Request Atomically

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderId,
      user: userId,

      orderStatus: {
        $in: RETURNABLE_ORDER_STATUSES,
      },

      "returnRequest.status": RETURN_STATUS.NONE,

      deliveredAt: {
        $gte: new Date(now.getTime() - RETURN_WINDOW_MS),
        $lte: now,
      },
    },
    {
      $set: {
        "returnRequest.status": RETURN_STATUS.REQUESTED,
        "returnRequest.reason": returnReason,
        "returnRequest.requestedAt": now,
      },

      $inc: {
        __v: 1,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .select("_id orderStatus returnRequest")
    .lean();

  if (!updatedOrder) {
    throw createOrderError(
      "Order state has changed. Please refresh and try again.",
      409,
      ORDER_ERROR_CODES.ORDER_NOT_RETURNABLE,
    );
  }

  return {
    orderId: updatedOrder._id,
    orderStatus: updatedOrder.orderStatus,
    returnRequest: updatedOrder.returnRequest,
  };
};
