import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import refundConfig from "../../config/refund.js";
import paymentConfig from "../../config/payment.js";

import {
  RETURN_STATUS,
  RETURNABLE_ORDER_STATUSES,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  REFUND_STATUS,
} from "../../constants/orderConstants.js";

import {
  RETURN_WINDOW_MS,
  MAX_RETURN_REASON_LENGTH,
} from "../../constants/returnConstants.js";

import {
  REFUND_METHOD,
  REFUND_REQUEST_STATE,
} from "../../constants/refundConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { createOrderError } from "./orderValidation.js";

import { getCustomerSnapshot } from "./orderHelpers.js";

import { validateRefundPreference } from "../../validators/refundPreferenceValidator.js";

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

export const requestCustomerReturn = async ({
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

  const returnReason = validateReturnReason(reason);

  // Start Transaction

  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        // Validate Customer

        await getCustomerSnapshot(userId, session);

        // Find Customer Order

        const order = await Order.findOne({
          _id: orderId,
          user: userId,
        })
          .select(
            "orderStatus deliveredAt returnRequest paymentMethod paymentStatus pricing",
          )
          .session(session)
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

        // Validate Order Payment State

        if (order.paymentStatus !== PAYMENT_STATUS.PAID) {
          throw createOrderError(
            "Only paid orders are eligible for return",
            409,
            ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
          );
        }

        // Validate Supported Payment Method

        if (
          ![
            PAYMENT_METHOD.COD,
            PAYMENT_METHOD.RAZORPAY,
            PAYMENT_METHOD.WALLET,
          ].includes(order.paymentMethod)
        ) {
          throw createOrderError(
            "Unsupported payment method",
            409,
            ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
          );
        }

        // Identify Wallet Order

        const isWalletOrder = order.paymentMethod === PAYMENT_METHOD.WALLET;

        // Restrict Simulated Wallet Returns

        if (
          isWalletOrder &&
          (!["development", "test"].includes(process.env.NODE_ENV) ||
            paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST)
        ) {
          throw createOrderError(
            "Wallet returns are available only in test mode",
            403,
            ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
          );
        }

        // Find Associated Payment

        const payments = await Payment.find({
          order: order._id,
          user: userId,
          method: order.paymentMethod,
          status: PAYMENT_STATUS.PAID,
        })
          .limit(2)
          .session(session)
          .lean();

        // Validate Unique Payment

        if (payments.length !== 1) {
          throw createOrderError(
            "Unable to identify a unique paid payment",
            409,
            ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
          );
        }

        const payment = payments[0];

        // Validate Payment Amount

        if (
          !Number.isSafeInteger(payment.amount) ||
          payment.amount <= 0 ||
          payment.amount !== order.pricing.totalAmount ||
          payment.currency !== order.pricing.currency
        ) {
          throw createOrderError(
            "Order and payment amounts do not match",
            409,
            ORDER_ERROR_CODES.PAYMENT_AMOUNT_MISMATCH,
          );
        }

        // Validate Existing Refund State

        if (payment.refund?.status !== REFUND_STATUS.NONE) {
          throw createOrderError(
            "Payment already contains refund information",
            409,
            ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
          );
        }

        // Validate Wallet Payment Integrity

        if (isWalletOrder) {
          if (
            payment.attemptNumber !== 1 ||
            !payment.paidAt ||
            payment.razorpayOrderId ||
            payment.razorpayPaymentId ||
            payment.currency !== "INR"
          ) {
            throw createOrderError(
              "Invalid wallet payment information",
              409,
              ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
            );
          }

          // Prevent Conflicting Refund Information

          if (
            payment.refund?.requestState !== REFUND_REQUEST_STATE.NOT_STARTED ||
            payment.refund?.requestId ||
            payment.refund?.razorpayRefundId ||
            payment.refund?.method
          ) {
            throw createOrderError(
              "Wallet payment already contains refund information",
              409,
              ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
            );
          }
        }

        // Determine Customer Refund Preference

        let selectedRefundMethod;

        if (isWalletOrder) {
          // Wallet Orders Must Be Refunded to Wallet

          if (
            refundMethod !== undefined &&
            refundMethod !== REFUND_METHOD.WALLET
          ) {
            throw createOrderError(
              "Wallet orders can only be refunded to wallet",
              400,
              ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
            );
          }

          selectedRefundMethod = REFUND_METHOD.WALLET;
        } else {
          // Preserve Existing COD and Razorpay Refund Validation

          try {
            selectedRefundMethod = validateRefundPreference({
              refundMethod,
              paymentMethod: order.paymentMethod,
              paymentStatus: order.paymentStatus,
              providerMode: payment.providerMode,
              walletRefundEnabled: refundConfig.walletRefundEnabled,
            });
          } catch (error) {
            if ([400, 409].includes(error.statusCode)) {
              throw createOrderError(
                error.message,
                error.statusCode,
                ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
              );
            }

            throw error;
          }
        }

        // Submit Return Request Atomically

        const updatedOrder = await Order.findOneAndUpdate(
          {
            _id: orderId,
            user: userId,

            orderStatus: {
              $in: RETURNABLE_ORDER_STATUSES,
            },

            paymentMethod: order.paymentMethod,

            paymentStatus: PAYMENT_STATUS.PAID,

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

              "refundPreference.method": selectedRefundMethod,

              "refundPreference.selectedAt": now,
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
        )
          .select("_id orderStatus returnRequest refundPreference")
          .lean();

        if (!updatedOrder) {
          throw createOrderError(
            "Order state has changed. Please refresh and try again.",
            409,
            ORDER_ERROR_CODES.ORDER_NOT_RETURNABLE,
          );
        }

        // Return Request Result

        return {
          orderId: updatedOrder._id,

          orderStatus: updatedOrder.orderStatus,

          returnRequest: updatedOrder.returnRequest,

          refundPreference: updatedOrder.refundPreference,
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
