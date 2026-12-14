import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import {
  ORDER_STATUS,
  ORDER_STATUS_TRANSITIONS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
} from "../../constants/orderConstants.js";

const createError = (message, statusCode) =>
  Object.assign(new Error(message), { statusCode });

export const updateAdminOrderStatus = async ({
  orderId,
  adminId,
  status,
  note = "",
  paymentReceived = false,
}) => {
  // Validate Inputs

  if (!mongoose.isObjectIdOrHexString(orderId)) {
    throw createError("Invalid order ID", 400);
  }

  if (!mongoose.isObjectIdOrHexString(adminId)) {
    throw createError("Invalid admin ID", 400);
  }

  if (!Object.values(ORDER_STATUS).includes(status)) {
    throw createError("Invalid order status", 400);
  }

  if (typeof note !== "string" || note.trim().length > 500) {
    throw createError("Invalid status note", 400);
  }

  const normalizedNote = note.trim();

  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      // Find Order

      const order = await Order.findById(orderId).session(session);

      if (!order) {
        throw createError("Order not found", 404);
      }

      // Idempotent Status Update

      if (order.orderStatus === status) {
        result = {
          message: "Order already has this status",
          order,
        };

        return;
      }

      // Prevent Manual Pending Order Confirmation

      if (order.orderStatus === ORDER_STATUS.PENDING) {
        throw createError("Pending orders cannot be manually confirmed", 409);
      }

      // Validate Status Transition

      const allowedTransitions =
        ORDER_STATUS_TRANSITIONS[order.orderStatus] || [];

      if (!allowedTransitions.includes(status)) {
        throw createError(
          `Cannot change order status from ${order.orderStatus} to ${status}`,
          409,
        );
      }

      // Validate Inventory Status

      if (order.inventoryStatus !== INVENTORY_STATUS.DEDUCTED) {
        throw createError("Order inventory has not been finalized", 409);
      }

      // Validate Online Payment

      if (
        order.paymentMethod === PAYMENT_METHOD.RAZORPAY &&
        order.paymentStatus !== PAYMENT_STATUS.PAID
      ) {
        throw createError("Online payment has not been completed", 409);
      }

      const now = new Date();

      // Handle Delivered Order

      if (status === ORDER_STATUS.DELIVERED) {
        // Handle Cash On Delivery

        if (order.paymentMethod === PAYMENT_METHOD.COD) {
          if (paymentReceived !== true) {
            throw createError(
              "Confirm COD payment collection before marking the order as delivered",
              400,
            );
          }

          const payment = await Payment.findOne({
            order: order._id,
            user: order.user,
            method: PAYMENT_METHOD.COD,
            attemptNumber: 1,
          }).session(session);

          if (!payment) {
            throw createError("COD payment record not found", 409);
          }

          if (payment.status !== order.paymentStatus) {
            throw createError("Order and payment status mismatch", 409);
          }

          if (payment.status === PAYMENT_STATUS.PENDING) {
            payment.status = PAYMENT_STATUS.PAID;

            payment.paidAt = now;

            payment.statusHistory.push({
              status: PAYMENT_STATUS.PAID,
              note: "COD payment collected on delivery",
              changedAt: now,
            });

            await payment.save({ session });

            order.paymentStatus = PAYMENT_STATUS.PAID;
          } else if (payment.status !== PAYMENT_STATUS.PAID) {
            throw createError("Invalid COD payment status", 409);
          }
        }

        order.deliveredAt = now;
      }

      // Update Order Status

      order.orderStatus = status;

      // Maintain Status History

      order.statusHistory.push({
        status,
        changedBy: adminId,
        note: normalizedNote || `Order status updated to ${status}`,
        changedAt: now,
      });

      // Save Order

      await order.save({ session });

      result = {
        message: "Order status updated successfully",
        order,
      };
    });

    const safeOrder = result.order.toObject();

    delete safeOrder.idempotencyKey;
    delete safeOrder.requestHash;
    delete safeOrder.__v;

    return {
      message: result.message,
      order: safeOrder,
    };
  } finally {
    await session.endSession();
  }
};
