import mongoose from "mongoose";

import { randomUUID } from "node:crypto";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  ORDER_STATUS,
  RETURN_STATUS,
  INVENTORY_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  REFUND_STATUS,
} from "../../constants/orderConstants.js";

import {
  REFUND_METHOD,
  REFUND_REQUEST_STATE,
} from "../../constants/refundConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import { releaseOrderStock } from "./orderInventory.js";

import { refundToWallet } from "../wallet/walletRefundService.js";

// Create Service Error

const createError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Complete Approved Return

export const completeReturnRequest = async ({
  orderId,
  adminId,
  productReceived,
  restoreStock,
  note = "",
}) => {
  // Validate IDs

  if (
    !mongoose.isObjectIdOrHexString(orderId) ||
    !mongoose.isObjectIdOrHexString(adminId)
  ) {
    throw createError("Invalid order or admin ID");
  }

  // Confirm Product Receipt

  if (productReceived !== true) {
    throw createError("Returned product receipt must be confirmed");
  }

  // Validate Stock Restoration Decision

  if (typeof restoreStock !== "boolean") {
    throw createError("Stock restoration decision is required");
  }

  // Validate Note

  if (typeof note !== "string" || note.trim().length > 500) {
    throw createError("Invalid completion note");
  }

  const normalizedNote = note.trim();

  if (!restoreStock && !normalizedNote) {
    throw createError("Reason is required when stock is not restored");
  }

  // Start Transaction

  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        // Find Order

        const order = await Order.findById(orderId).session(session);

        if (!order) {
          throw createError("Order not found", 404);
        }

        // Prevent Duplicate Return Completion

        if (order.returnRequest?.status === RETURN_STATUS.COMPLETED) {
          throw createError("Return is already completed", 409);
        }

        // Validate Order Status

        if (order.orderStatus !== ORDER_STATUS.DELIVERED) {
          throw createError("Order is not eligible for return completion", 409);
        }

        // Validate Return Approval

        if (order.returnRequest?.status !== RETURN_STATUS.APPROVED) {
          throw createError("Return request must be approved first", 409);
        }

        // Validate Inventory State

        if (order.inventoryStatus !== INVENTORY_STATUS.DEDUCTED) {
          throw createError("Invalid order inventory state", 409);
        }

        // Validate Payment State

        if (order.paymentStatus !== PAYMENT_STATUS.PAID) {
          throw createError("Order payment is not completed", 409);
        }

        // Identify Wallet Order

        const isWalletOrder = order.paymentMethod === PAYMENT_METHOD.WALLET;

        // Restrict Simulated Wallet Returns

        if (
          isWalletOrder &&
          (!["development", "test"].includes(process.env.NODE_ENV) ||
            paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST)
        ) {
          throw createError(
            "Wallet returns are available only in test mode",
            403,
          );
        }

        // Find Paid Payment Record

        const payments = await Payment.find({
          order: order._id,
          user: order.user,
          method: order.paymentMethod,
          status: PAYMENT_STATUS.PAID,
        })
          .limit(2)
          .session(session);

        if (payments.length !== 1) {
          throw createError("Unable to identify a unique paid payment", 409);
        }

        const payment = payments[0];

        // Validate Payment Amount

        if (
          payment.amount !== order.pricing.totalAmount ||
          payment.currency !== order.pricing.currency
        ) {
          throw createError("Order and payment amounts do not match", 409);
        }

        // Prevent Duplicate Refund Requests

        if (payment.refund?.status !== REFUND_STATUS.NONE) {
          throw createError("A refund request already exists", 409);
        }

        const now = new Date();

        // Validate Wallet Payment and Refund Preference

        if (isWalletOrder) {
          if (
            payment.attemptNumber !== 1 ||
            !payment.paidAt ||
            payment.razorpayOrderId ||
            payment.razorpayPaymentId ||
            !Number.isSafeInteger(payment.amount) ||
            payment.amount <= 0 ||
            payment.currency !== "INR"
          ) {
            throw createError("Invalid wallet payment information", 409);
          }

          if (
            payment.refund?.requestState !== REFUND_REQUEST_STATE.NOT_STARTED ||
            payment.refund?.requestId ||
            payment.refund?.razorpayRefundId ||
            payment.refund?.method
          ) {
            throw createError(
              "Wallet payment already contains refund information",
              409,
            );
          }

          const selectedAt = order.refundPreference?.selectedAt
            ? new Date(order.refundPreference.selectedAt).getTime()
            : NaN;

          if (
            order.refundPreference?.method !== REFUND_METHOD.WALLET ||
            !Number.isFinite(selectedAt) ||
            selectedAt > now.getTime()
          ) {
            throw createError("Invalid wallet refund preference", 409);
          }
        }

        // Restore Resellable Product Stock

        if (restoreStock) {
          await releaseOrderStock(order.items, session);

          order.inventoryStatus = INVENTORY_STATUS.RESTORED;
        }

        // Complete Return

        order.returnRequest.status = RETURN_STATUS.COMPLETED;

        order.returnRequest.completedAt = now;

        order.orderStatus = ORDER_STATUS.RETURNED;

        order.paymentStatus = PAYMENT_STATUS.REFUND_PENDING;

        // Update Order Status History

        order.statusHistory.push({
          status: ORDER_STATUS.RETURNED,

          changedBy: adminId,

          note: normalizedNote || "Return completed and stock restored",

          changedAt: now,
        });

        // Create Pending Refund Request

        payment.status = PAYMENT_STATUS.REFUND_PENDING;

        payment.refund.amount = payment.amount;

        payment.refund.status = REFUND_STATUS.PENDING;

        payment.refund.reason = order.returnRequest.reason;

        payment.refund.requestedAt = now;

        payment.refund.processedAt = null;

        // Update Payment History

        payment.statusHistory.push({
          status: PAYMENT_STATUS.REFUND_PENDING,

          note: "Refund requested after return completion",

          changedAt: now,
        });

        // Process Automatic Wallet Refund

        if (isWalletOrder) {
          // Prepare Wallet Refund Metadata

          payment.refund.method = REFUND_METHOD.WALLET;

          payment.refund.requestId = randomUUID();

          payment.refund.requestState = REFUND_REQUEST_STATE.PROCESSING;

          payment.refund.initiatedBy = adminId;

          payment.refund.initiatedAt = now;

          // Credit Simulated Wallet Balance

          const walletRefund = await refundToWallet({
            order,
            payment,
            session,
          });

          // Prevent Duplicate Wallet Credits

          if (walletRefund.alreadyProcessed) {
            throw createError("Wallet refund has already been processed", 409);
          }

          // Complete Wallet Refund

          payment.status = PAYMENT_STATUS.REFUNDED;

          payment.refund.status = REFUND_STATUS.PROCESSED;

          payment.refund.requestState = REFUND_REQUEST_STATE.COMPLETED;

          payment.refund.processedAt = now;

          order.paymentStatus = PAYMENT_STATUS.REFUNDED;

          // Update Wallet Refund Payment History

          payment.statusHistory.push({
            status: PAYMENT_STATUS.REFUNDED,

            note: "Simulated wallet refund completed after return",

            changedAt: now,
          });
        }

        // Save Order and Payment

        await order.save({ session });

        await payment.save({ session });

        // Return Completion Response

        return {
          message: isWalletOrder
            ? "Return completed successfully. Simulated refund credited to wallet."
            : "Return completed successfully. Refund is pending.",

          orderId: order._id,

          orderStatus: order.orderStatus,

          returnRequest: order.returnRequest.toObject(),

          inventoryStatus: order.inventoryStatus,

          paymentStatus: order.paymentStatus,

          stockRestored: restoreStock,

          refundStatus: payment.refund.status,

          ...(isWalletOrder && {
            refundMethod: REFUND_METHOD.WALLET,

            refundAmount: payment.refund.amount,

            currency: payment.currency,
          }),
        };
      },
      {
        readConcern: {
          level: "snapshot",
        },

        writeConcern: {
          w: "majority",
        },

        readPreference: "primary",
      },
    );
  } finally {
    await session.endSession();
  }
};
