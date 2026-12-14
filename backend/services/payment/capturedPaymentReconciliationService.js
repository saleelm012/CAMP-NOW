import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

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

import paymentConfig from "../../config/payment.js";

import { getRazorpayClient } from "./razorpayClient.js";

import { recordPaymentForReview } from "./paymentReconciliationReviewService.js";

import { removePurchasedCartItems } from "../order/orderHelpers.js";

// Create Payment Error

const createPaymentError = (message, statusCode = 409) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Validate Razorpay Gateway Payment

const validateGatewayPayment = (gatewayPayment, payment, razorpayPaymentId) => {
  if (
    !gatewayPayment ||
    gatewayPayment.id !== razorpayPaymentId ||
    (payment.razorpayPaymentId &&
      gatewayPayment.id !== payment.razorpayPaymentId) ||
    gatewayPayment.order_id !== payment.razorpayOrderId ||
    gatewayPayment.status !== "captured" ||
    gatewayPayment.captured !== true ||
    gatewayPayment.amount !== payment.amount ||
    gatewayPayment.currency !== payment.currency
  ) {
    throw createPaymentError("Gateway payment verification failed");
  }
};

// Reconcile Captured Razorpay Test Payment

export const reconcileCapturedPayment = async ({
  orderId,
  razorpayPaymentId,
}) => {
  // Allow reconciliation only in Razorpay Test Mode

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST ||
    !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw createPaymentError(
      "Test payment reconciliation is unavailable.",
      503,
    );
  }

  // Validate Request Identifiers

  if (
    !mongoose.isValidObjectId(orderId) ||
    typeof razorpayPaymentId !== "string" ||
    !/^pay_[A-Za-z0-9]+$/.test(razorpayPaymentId)
  ) {
    throw createPaymentError("Invalid payment reconciliation input", 400);
  }

  // Find Local Payment Record

  const payment = await Payment.findOne({
    order: orderId,
    method: PAYMENT_METHOD.RAZORPAY,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,
    attemptNumber: 1,
  }).lean();

  if (!payment || !payment.razorpayOrderId) {
    throw createPaymentError("Payment not found", 404);
  }

  // Fetch Authoritative Payment Details From Razorpay

  const gatewayPayment =
    await getRazorpayClient().fetchPayment(razorpayPaymentId);

  // Validate Gateway Payment

  validateGatewayPayment(gatewayPayment, payment, razorpayPaymentId);

  // Start MongoDB Transaction

  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(
      async () => {
        // Fetch Current Order And Payment

        const currentOrder = await Order.findById(orderId).session(session);

        const currentPayment = await Payment.findById(payment._id).session(
          session,
        );

        if (!currentOrder || !currentPayment) {
          throw createPaymentError("Order or payment not found", 404);
        }

        // Verify Current Database Records

        if (
          String(currentPayment.order) !== String(currentOrder._id) ||
          String(currentPayment.user) !== String(currentOrder.user) ||
          currentOrder.paymentMethod !== PAYMENT_METHOD.RAZORPAY ||
          currentPayment.providerMode !== PAYMENT_PROVIDER_MODE.TEST ||
          currentPayment.gatewayOrderStatus !== GATEWAY_ORDER_STATUS.CREATED ||
          currentPayment.razorpayOrderId !== gatewayPayment.order_id ||
          currentPayment.amount !== gatewayPayment.amount ||
          currentPayment.currency !== gatewayPayment.currency ||
          (currentPayment.razorpayPaymentId &&
            currentPayment.razorpayPaymentId !== razorpayPaymentId)
        ) {
          throw createPaymentError("Payment record mismatch");
        }

        // Idempotent Success
        // Prevent Duplicate Payment Confirmation

        if (
          currentPayment.status === PAYMENT_STATUS.PAID &&
          currentOrder.paymentStatus === PAYMENT_STATUS.PAID &&
          currentOrder.orderStatus === ORDER_STATUS.CONFIRMED &&
          currentOrder.inventoryStatus === INVENTORY_STATUS.DEDUCTED
        ) {
          if (currentPayment.razorpayPaymentId !== razorpayPaymentId) {
            throw createPaymentError("Different payment already confirmed");
          }

          return {
            success: true,
            alreadyProcessed: true,
            orderId: String(currentOrder._id),
          };
        }

        // Validate Active Reservation

        const now = new Date();

        const canConfirm =
          currentOrder.orderStatus === ORDER_STATUS.PENDING &&
          currentOrder.paymentStatus === PAYMENT_STATUS.PENDING &&
          currentOrder.inventoryStatus === INVENTORY_STATUS.RESERVED &&
          currentOrder.reservationExpiresAt instanceof Date &&
          currentOrder.reservationExpiresAt > now &&
          currentPayment.status === PAYMENT_STATUS.PENDING &&
          !currentPayment.razorpayPaymentId;

        // Captured Payment Requires Manual Review
        // If Reservation Is No Longer Eligible

        if (!canConfirm) {
          return {
            success: false,
            requiresReview: true,
            alreadyProcessed: false,
            orderId: String(currentOrder._id),
            paymentRecordId: String(currentPayment._id),
            razorpayPaymentId,
            razorpayOrderId: currentPayment.razorpayOrderId,
            reason:
              "Captured payment cannot be confirmed because the order reservation is no longer eligible",
          };
        }

        // Update Payment Status

        currentPayment.status = PAYMENT_STATUS.PAID;
        currentPayment.razorpayPaymentId = razorpayPaymentId;
        currentPayment.verifiedAt = now;
        currentPayment.paidAt = now;

        currentPayment.statusHistory.push({
          status: PAYMENT_STATUS.PAID,
          note: "Captured test payment reconciled",
          changedAt: now,
        });

        // Confirm Order

        currentOrder.paymentStatus = PAYMENT_STATUS.PAID;
        currentOrder.orderStatus = ORDER_STATUS.CONFIRMED;
        currentOrder.inventoryStatus = INVENTORY_STATUS.DEDUCTED;
        currentOrder.reservationExpiresAt = null;

        currentOrder.statusHistory.push({
          status: ORDER_STATUS.CONFIRMED,
          note: "Captured test payment reconciled",
          changedAt: now,
        });

        // Save Payment And Order Atomically

        await currentPayment.save({ session });
        await currentOrder.save({ session });

        // Remove Purchased Cart Items

        await removePurchasedCartItems(
          currentOrder.user,
          currentOrder.items,
          session,
        );

        return {
          success: true,
          alreadyProcessed: false,
          orderId: String(currentOrder._id),
        };
      },
      {
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
        readPreference: "primary",
      },
    );

    // Record Payment For Review If Required

    if (result.requiresReview) {
      await recordPaymentForReview({
        orderId: result.orderId,
        paymentId: result.paymentRecordId,
        razorpayPaymentId: result.razorpayPaymentId,
        razorpayOrderId: result.razorpayOrderId,
        reason: result.reason,
      });

      return {
        success: false,
        requiresReview: true,
        orderId: result.orderId,
        message: "Captured payment recorded for reconciliation review",
      };
    }

    return result;
  } finally {
    await session.endSession();
  }
};
