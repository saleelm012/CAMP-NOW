import mongoose from "mongoose";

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

import { releaseOrderStock } from "../order/orderInventory.js";

import { getRazorpayClient } from "./razorpayClient.js";
import { recoverGatewayOrder } from "./gatewayOrderRecovery.js";

import { fetchAllGatewayPayments } from "./fetchAllGatewayPayments.js";

// Cancellation Types

const CANCELLATION_TYPE = Object.freeze({
  EXPIRY: "expiry",
  MANUAL: "manual",
});

// Create Cancellation Error

const createCancellationError = (message, statusCode = 409) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

const isRateLimitError = (error) =>
  Number(error?.statusCode) === 429 ||
  Number(error?.status) === 429 ||
  Number(error?.response?.status) === 429;

// Validate Test Payment Environment

const ensureTestCancellationAllowed = () => {
  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST ||
    !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw createCancellationError(
      "Test reservation cancellation is unavailable",
      503,
    );
  }
};

// Validate Pending Reservation

const isPendingReservation = (order) =>
  order?.paymentMethod === PAYMENT_METHOD.RAZORPAY &&
  order?.orderStatus === ORDER_STATUS.PENDING &&
  order?.paymentStatus === PAYMENT_STATUS.PENDING &&
  order?.inventoryStatus === INVENTORY_STATUS.RESERVED &&
  order?.reservationExpiresAt instanceof Date;

// Validate Expired Reservation

const isExpiredReservation = (order) =>
  isPendingReservation(order) && order.reservationExpiresAt <= new Date();

// Shared Reservation Inspection

const inspectTestReservation = async ({
  orderId,
  userId,
  cancellationType,
}) => {
  ensureTestCancellationAllowed();

  if (!mongoose.isObjectIdOrHexString(orderId)) {
    throw createCancellationError("Invalid order ID", 400);
  }

  const isManual = cancellationType === CANCELLATION_TYPE.MANUAL;

  if (isManual && !mongoose.isObjectIdOrHexString(userId)) {
    throw createCancellationError("Invalid user ID", 400);
  }

  // Verify Customer Ownership For Manual Cancellation

  const order = await Order.findOne({
    _id: orderId,

    ...(isManual ? { user: userId } : {}),
  }).lean();

  if (!order) {
    throw createCancellationError("Order not found", 404);
  }

  const isEligible = isManual
    ? isPendingReservation(order)
    : isExpiredReservation(order);

  if (!isEligible) {
    return {
      action: "skip",
      reason: "Order reservation is not eligible for cancellation",
    };
  }

  // Find Existing Test Payment

  let payment = await Payment.findOne({
    order: order._id,
    user: order.user,
    method: PAYMENT_METHOD.RAZORPAY,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
    attemptNumber: 1,
  }).lean();

  // No gateway request has been claimed yet.
  // The cancellation transaction must recheck this exact state.
  if (
    payment?.status === PAYMENT_STATUS.PENDING &&
    payment.gatewayOrderStatus === GATEWAY_ORDER_STATUS.NOT_STARTED &&
    !payment.razorpayOrderId &&
    !payment.razorpayPaymentId
  ) {
    return {
      action: "expiry_candidate",
      orderId: String(order._id),
      userId: String(order.user),
      paymentId: String(payment._id),
      gatewayOrderStatus: GATEWAY_ORDER_STATUS.NOT_STARTED,
      amount: payment.amount,
      currency: payment.currency,
    };
  }

  // Recover uncertain gateway references without creating a new order
  if (
    payment?.status === PAYMENT_STATUS.PENDING &&
    !payment.razorpayPaymentId &&
    !payment.razorpayOrderId &&
    [GATEWAY_ORDER_STATUS.CREATING, GATEWAY_ORDER_STATUS.UNKNOWN].includes(
      payment.gatewayOrderStatus,
    )
  ) {
    try {
      const recovered = await recoverGatewayOrder({
        order,
        payment,
        userId: order.user,
      });
      if (recovered) payment = recovered;
    } catch (error) {
      if (isRateLimitError(error)) throw error;
      console.error(
        "Gateway order recovery failed:",
        error?.message || error?.error?.description,
      );
      return { action: "hold", reason: "Unable to verify gateway order" };
    }
  }

  if (
    !payment ||
    payment.status !== PAYMENT_STATUS.PENDING ||
    payment.razorpayPaymentId ||
    payment.gatewayOrderStatus !== GATEWAY_ORDER_STATUS.CREATED ||
    !payment.razorpayOrderId
  ) {
    return {
      action: "hold",
      reason: "Local payment state requires review",
    };
  }

  // Fetch Gateway Payment History

  let gatewayPayments;

  try {
    const gateway = getRazorpayClient();

    gatewayPayments = await fetchAllGatewayPayments(
      (gatewayOrderId, options) =>
        gateway.fetchOrderPayments(gatewayOrderId, options),

      payment.razorpayOrderId,
    );
  } catch (error) {
    if (isRateLimitError(error)) throw error;
    console.error(
      "Test reservation gateway lookup failed:",
      error?.message || error?.error?.description,
    );

    return {
      action: "hold",
      reason: "Unable to verify gateway payments",
    };
  }

  // Validate Gateway Payment Details

  const hasMismatch = gatewayPayments.some(
    (item) =>
      !item ||
      item.order_id !== payment.razorpayOrderId ||
      item.amount !== payment.amount ||
      item.currency !== payment.currency ||
      typeof item.id !== "string" ||
      !/^pay_[A-Za-z0-9]+$/.test(item.id),
  );

  if (hasMismatch) {
    return {
      action: "hold",
      reason: "Gateway payment details mismatch",
    };
  }

  // Detect Captured Payments

  const capturedPayments = gatewayPayments.filter(
    (item) => item.status === "captured" && item.captured === true,
  );

  if (capturedPayments.length > 0) {
    return {
      action: "reconcile_captured",

      paymentIds: capturedPayments.map((item) => item.id),
    };
  }

  // Preserve Authorized Or Uncertain Payments

  const hasUncertainPayments = gatewayPayments.some(
    (item) => item.status !== "failed" || item.captured !== false,
  );

  if (hasUncertainPayments) {
    return {
      action: "hold",
      reason: "Payment outcome is uncertain",
    };
  }

  // Eligible For Local Reservation Cancellation

  return {
    action: "expiry_candidate",

    orderId: String(order._id),

    userId: String(order.user),

    paymentId: String(payment._id),

    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,
    razorpayOrderId: payment.razorpayOrderId,

    amount: payment.amount,

    currency: payment.currency,
  };
};

// Inspect Expired Reservation
// Preserve Existing Background Job Compatibility

export const inspectTestReservationForExpiry = async (orderId) =>
  inspectTestReservation({
    orderId,
    cancellationType: CANCELLATION_TYPE.EXPIRY,
  });

// Shared Cancellation Transaction

const releaseTestReservation = async ({ inspection, cancellationType }) => {
  ensureTestCancellationAllowed();

  if (inspection.action !== "expiry_candidate") {
    return inspection;
  }

  if (
    ![GATEWAY_ORDER_STATUS.NOT_STARTED, GATEWAY_ORDER_STATUS.CREATED].includes(
      inspection.gatewayOrderStatus,
    ) ||
    (inspection.gatewayOrderStatus === GATEWAY_ORDER_STATUS.CREATED &&
      !inspection.razorpayOrderId)
  ) {
    return { action: "hold", reason: "Gateway state requires review" };
  }

  // Explicit Sandbox Release Flag

  if (process.env.TEST_RESERVATION_RELEASE_ENABLED !== "true") {
    return {
      action: "hold",
      reason: "Test reservation release is disabled",
    };
  }

  const isManual = cancellationType === CANCELLATION_TYPE.MANUAL;

  const cancellationReason = isManual
    ? "Test payment reservation cancelled by customer"
    : "Test payment reservation expired";

  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        const now = new Date();

        // Atomically Claim Pending Reservation

        const order = await Order.findOneAndUpdate(
          {
            _id: inspection.orderId,

            user: inspection.userId,

            paymentMethod: PAYMENT_METHOD.RAZORPAY,

            orderStatus: ORDER_STATUS.PENDING,

            paymentStatus: PAYMENT_STATUS.PENDING,

            inventoryStatus: INVENTORY_STATUS.RESERVED,

            reservationExpiresAt: isManual ? { $type: "date" } : { $lte: now },
          },
          {
            $set: {
              orderStatus: ORDER_STATUS.CANCELLED,

              paymentStatus: PAYMENT_STATUS.CANCELLED,

              inventoryStatus: INVENTORY_STATUS.RELEASED,

              reservationExpiresAt: null,

              "cancellation.reason": cancellationReason,

              "cancellation.cancelledAt": now,

              ...(isManual
                ? {
                    "cancellation.cancelledBy": inspection.userId,
                  }
                : {}),
            },

            $push: {
              statusHistory: {
                status: ORDER_STATUS.CANCELLED,

                note: cancellationReason,

                changedAt: now,

                ...(isManual ? { changedBy: inspection.userId } : {}),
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

        // Prevent Duplicate Cancellation

        if (!order) {
          return {
            action: "skip",
            reason: "Reservation state changed",
          };
        }

        // Cancel Local Test Payment

        const paymentResult = await Payment.updateOne(
          {
            _id: inspection.paymentId,

            order: order._id,

            user: order.user,

            method: PAYMENT_METHOD.RAZORPAY,

            providerMode: PAYMENT_PROVIDER_MODE.TEST,

            gatewayOrderStatus: inspection.gatewayOrderStatus,

            ...(inspection.gatewayOrderStatus ===
            GATEWAY_ORDER_STATUS.NOT_STARTED
              ? { razorpayOrderId: { $exists: false } }
              : { razorpayOrderId: inspection.razorpayOrderId }),

            amount: inspection.amount,

            currency: inspection.currency,

            attemptNumber: 1,

            status: PAYMENT_STATUS.PENDING,

            $or: [{ razorpayPaymentId: null }, { razorpayPaymentId: "" }],
          },
          {
            $set: {
              status: PAYMENT_STATUS.CANCELLED,
            },

            $push: {
              statusHistory: {
                status: PAYMENT_STATUS.CANCELLED,

                note: cancellationReason,

                changedAt: now,
              },
            },

            $inc: {
              __v: 1,
            },
          },
          {
            session,

            runValidators: true,
          },
        );

        // Roll Back If Payment State Changed

        if (paymentResult.modifiedCount !== 1) {
          throw createCancellationError(
            "Unable to cancel pending test payment",
          );
        }

        // Release Reserved Product Stock

        await releaseOrderStock(order.items, session);

        return {
          action: "released",

          orderId: String(order._id),

          message: isManual
            ? "Pending test reservation cancelled successfully"
            : "Expired test reservation released",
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

// Automatic Expiry Cancellation

export const expireTestOrderReservation = async (orderId) => {
  const inspection = await inspectTestReservationForExpiry(orderId);

  return releaseTestReservation({
    inspection,

    cancellationType: CANCELLATION_TYPE.EXPIRY,
  });
};

// Manual Customer Cancellation

export const cancelPendingTestReservation = async ({ userId, orderId }) => {
  const inspection = await inspectTestReservation({
    userId,

    orderId,

    cancellationType: CANCELLATION_TYPE.MANUAL,
  });

  return releaseTestReservation({
    inspection,

    cancellationType: CANCELLATION_TYPE.MANUAL,
  });
};
