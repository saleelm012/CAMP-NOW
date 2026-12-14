
import mongoose from "mongoose";

import Order from "../../models/Order.js";

import {
  ORDER_STATUS,
  RETURN_STATUS,
  RETURN_STATUS_TRANSITIONS,
} from "../../constants/orderConstants.js";

// Create Service Error

const createError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Review Customer Return Request

export const reviewReturnRequest = async ({
  orderId,
  adminId,
  status,
  adminNote = "",
}) => {
  // Validate IDs

  if (
    !mongoose.isObjectIdOrHexString(orderId) ||
    !mongoose.isObjectIdOrHexString(adminId)
  ) {
    throw createError("Invalid order or admin ID");
  }

  // Validate Review Status

  if (
    ![RETURN_STATUS.APPROVED, RETURN_STATUS.REJECTED].includes(status)
  ) {
    throw createError("Invalid return review status");
  }

  // Validate Admin Note

  if (
    typeof adminNote !== "string" ||
    adminNote.trim().length > 500
  ) {
    throw createError("Invalid admin note");
  }

  const normalizedNote = adminNote.trim();

  // Require Reason for Rejection

  if (
    status === RETURN_STATUS.REJECTED &&
    !normalizedNote
  ) {
    throw createError("Rejection reason is required");
  }

  // Find Order

  const order = await Order.findById(orderId)
    .select("orderStatus returnRequest")
    .lean();

  if (!order) {
    throw createError("Order not found", 404);
  }

  // Validate Order Status

  if (order.orderStatus !== ORDER_STATUS.DELIVERED) {
    throw createError(
      "Only delivered orders can be reviewed for return",
      409,
    );
  }

  // Validate Return Status Transition

  const currentStatus = order.returnRequest?.status;

  const allowedStatuses =
    RETURN_STATUS_TRANSITIONS[currentStatus] || [];

  if (
    currentStatus !== RETURN_STATUS.REQUESTED ||
    !allowedStatuses.includes(status)
  ) {
    throw createError(
      "This return request cannot be reviewed",
      409,
    );
  }

  // Update Return Request Atomically

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: orderId,

      orderStatus: ORDER_STATUS.DELIVERED,

      "returnRequest.status": RETURN_STATUS.REQUESTED,
    },
    {
      $set: {
        "returnRequest.status": status,

        "returnRequest.reviewedAt": new Date(),

        "returnRequest.reviewedBy": adminId,

        "returnRequest.adminNote": normalizedNote,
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
    .select("_id orderId orderStatus returnRequest")
    .lean();

  // Handle Concurrent Updates

  if (!updatedOrder) {
    throw createError(
      "Return request state has changed. Please refresh and try again.",
      409,
    );
  }

  // Return Response

  return {
    message:
      status === RETURN_STATUS.APPROVED
        ? "Return request approved successfully"
        : "Return request rejected successfully",

    order: updatedOrder,
  };
};
