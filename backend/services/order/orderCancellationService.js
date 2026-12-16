import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
  REFUND_STATUS,
  CANCELLABLE_ORDER_STATUSES,
} from "../../constants/orderConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import { REFUND_METHOD } from "../../constants/refundConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { createOrderError } from "./orderValidation.js";

import { getCustomerSnapshot } from "./orderHelpers.js";

import { releaseOrderStock } from "./orderInventory.js";

import { cancelPendingTestPayment } from "../payment/testPaymentCancellationService.js";

import { cancelPaidOrder } from "./paidOrderCancellationService.js";

import { cancelWalletOrder } from "./walletOrderCancellationService.js";

// Cancellation Reason Validation

const validateCancellationReason = (reason) => {
  if (typeof reason !== "string") {
    throw createOrderError(
      "Cancellation reason is required",
      400,
      ORDER_ERROR_CODES.INVALID_CANCELLATION_REASON,
    );
  }

  const normalizedReason = reason.trim();

  if (normalizedReason.length === 0 || normalizedReason.length > 500) {
    throw createOrderError(
      "Cancellation reason must contain 1 to 500 characters",
      400,
      ORDER_ERROR_CODES.INVALID_CANCELLATION_REASON,
    );
  }

  return normalizedReason;
};

// Cancel Customer Order

export const cancelCustomerOrder = async ({
  userId,
  orderId,
  reason,
  refundMethod,
}) => {
  // Validate Order ID

  if (!mongoose.isObjectIdOrHexString(orderId)) {
    throw createOrderError(
      "Invalid order ID",
      400,
      ORDER_ERROR_CODES.INVALID_ORDER_ID,
    );
  }

  const cancellationReason = validateCancellationReason(reason);

  // Validate Refund Method

  if (
    refundMethod !== undefined &&
    !Object.values(REFUND_METHOD).includes(refundMethod)
  ) {
    throw createOrderError(
      "Invalid refund method",
      400,
      ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
    );
  }

  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        // Validate Customer

        await getCustomerSnapshot(userId, session);

        // Find Customer Order

        const existingOrder = await Order.findOne({
          _id: orderId,
          user: userId,
        }).session(session);

        if (!existingOrder) {
          throw createOrderError(
            "Order not found",
            404,
            ORDER_ERROR_CODES.ORDER_NOT_FOUND,
          );
        }

        // Handle Already Cancelled Order

        if (existingOrder.orderStatus === ORDER_STATUS.CANCELLED) {
          const savedRefundMethod =
            existingOrder.refundPreference?.method ?? null;

          if (
            refundMethod !== undefined &&
            refundMethod !== savedRefundMethod &&
            (savedRefundMethod !== null ||
              refundMethod === REFUND_METHOD.WALLET)
          ) {
            throw createOrderError(
              "Refund preference cannot be changed after cancellation",
              409,
              ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
            );
          }

          return {
            orderId: existingOrder._id,

            orderStatus: existingOrder.orderStatus,

            paymentStatus: existingOrder.paymentStatus,

            inventoryStatus: existingOrder.inventoryStatus,

            refundPreference: savedRefundMethod,

            isAlreadyCancelled: true,
          };
        }

        // Validate Wallet Refund Eligibility

        if (
          refundMethod === REFUND_METHOD.WALLET &&
          (![PAYMENT_METHOD.RAZORPAY, PAYMENT_METHOD.WALLET].includes(
            existingOrder.paymentMethod,
          ) ||
            existingOrder.paymentStatus !== PAYMENT_STATUS.PAID)
        ) {
          throw createOrderError(
            "Wallet refund is unavailable for this order",
            409,
            ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
          );
        }

        // Cancel Pending Razorpay Test Payment

        if (
          existingOrder.orderStatus === ORDER_STATUS.PENDING &&
          existingOrder.paymentMethod === PAYMENT_METHOD.RAZORPAY &&
          paymentConfig.mode === PAYMENT_PROVIDER_MODE.TEST
        ) {
          const testPayment = await Payment.findOne({
            order: existingOrder._id,
            user: userId,
            method: PAYMENT_METHOD.RAZORPAY,
            attemptNumber: 1,
            providerMode: PAYMENT_PROVIDER_MODE.TEST,
          }).session(session);

          if (!testPayment) {
            throw createOrderError(
              "Razorpay Test payment not found",
              409,
              ORDER_ERROR_CODES.PAYMENT_NOT_FOUND,
            );
          }

          return await cancelPendingTestPayment({
            existingOrder,
            userId,
            cancellationReason,
            session,
          });
        }

        // Validate Cancellation Eligibility

        if (!CANCELLABLE_ORDER_STATUSES.includes(existingOrder.orderStatus)) {
          throw createOrderError(
            "This order can no longer be cancelled",
            409,
            ORDER_ERROR_CODES.ORDER_NOT_CANCELLABLE,
          );
        }

        // Validate Pending Payment State

        if (existingOrder.orderStatus === ORDER_STATUS.PENDING) {
          throw createOrderError(
            "Please cancel the pending payment instead",
            409,
            ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
          );
        }

        // Validate Inventory State

        if (existingOrder.inventoryStatus !== INVENTORY_STATUS.DEDUCTED) {
          throw createOrderError(
            "Order inventory cannot be restored",
            409,
            ORDER_ERROR_CODES.INVALID_INVENTORY_STATE,
          );
        }

        // Cancel Confirmed Paid Wallet Order

        if (existingOrder.paymentMethod === PAYMENT_METHOD.WALLET) {
          return await cancelWalletOrder({
            existingOrder,
            userId,
            cancellationReason,
            refundMethod,
            session,
          });
        }

        // Cancel Confirmed Paid Razorpay Test Order

        if (
          existingOrder.paymentMethod === PAYMENT_METHOD.RAZORPAY &&
          existingOrder.paymentStatus === PAYMENT_STATUS.PAID
        ) {
          return await cancelPaidOrder({
            existingOrder,
            userId,
            cancellationReason,
            refundMethod,
            session,
          });
        }

        // Validate Remaining Payment Methods

        if (existingOrder.paymentMethod !== PAYMENT_METHOD.COD) {
          throw createOrderError(
            "Cancellation is unavailable for this payment state",
            409,
            ORDER_ERROR_CODES.ORDER_NOT_CANCELLABLE,
          );
        }

        // Find Associated COD Payment

        const payment = await Payment.findOne({
          order: existingOrder._id,

          user: userId,

          method: PAYMENT_METHOD.COD,

          attemptNumber: 1,
        }).session(session);

        if (!payment) {
          throw createOrderError(
            "Payment not found",
            404,
            ORDER_ERROR_CODES.PAYMENT_NOT_FOUND,
          );
        }

        // Validate Payment Amount

        if (
          payment.amount !== existingOrder.pricing.totalAmount ||
          payment.currency !== existingOrder.pricing.currency
        ) {
          throw createOrderError(
            "Order and payment amounts do not match",
            409,
            ORDER_ERROR_CODES.PAYMENT_AMOUNT_MISMATCH,
          );
        }

        // Validate COD Payment State

        if (
          existingOrder.paymentStatus !== PAYMENT_STATUS.PENDING ||
          payment.status !== PAYMENT_STATUS.PENDING ||
          payment.refund?.status !== REFUND_STATUS.NONE
        ) {
          throw createOrderError(
            "Order payment cannot be cancelled",
            409,
            ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
          );
        }

        const now = new Date();

        // Atomically Cancel Confirmed COD Order

        const order = await Order.findOneAndUpdate(
          {
            _id: orderId,

            user: userId,

            paymentMethod: PAYMENT_METHOD.COD,

            orderStatus: ORDER_STATUS.CONFIRMED,

            paymentStatus: PAYMENT_STATUS.PENDING,

            inventoryStatus: INVENTORY_STATUS.DEDUCTED,
          },
          {
            $set: {
              orderStatus: ORDER_STATUS.CANCELLED,

              paymentStatus: PAYMENT_STATUS.CANCELLED,

              inventoryStatus: INVENTORY_STATUS.RESTORED,

              reservationExpiresAt: null,

              "cancellation.reason": cancellationReason,

              "cancellation.cancelledAt": now,

              "cancellation.cancelledBy": userId,
            },

            $push: {
              statusHistory: {
                status: ORDER_STATUS.CANCELLED,

                changedBy: userId,

                note: "Order cancelled by customer",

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
            "Order status has changed. Please refresh.",
            409,
            ORDER_ERROR_CODES.ORDER_NOT_CANCELLABLE,
          );
        }

        // Restore Deducted Stock

        await releaseOrderStock(order.items, session);

        // Update Payment Status

        payment.status = PAYMENT_STATUS.CANCELLED;

        // Update Payment History

        payment.statusHistory.push({
          status: PAYMENT_STATUS.CANCELLED,

          note: "COD payment cancelled by customer",

          changedAt: now,
        });

        await payment.save({ session });

        // Return Cancellation Result

        return {
          orderId: order._id,

          orderStatus: order.orderStatus,

          paymentStatus: order.paymentStatus,

          inventoryStatus: order.inventoryStatus,

          isAlreadyCancelled: false,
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
