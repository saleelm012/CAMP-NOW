import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  ORDER_STATUS,
  INVENTORY_STATUS,
} from "../../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../../constants/paymentGatewayConstants.js";

import { getRazorpayClient } from "./razorpayClient.js";

import { reconcileCapturedPayment } from "./capturedPaymentReconciliationService.js";

import { recordPaymentForReview } from "./paymentReconciliationReviewService.js";

import { fetchAllGatewayPayments } from "./fetchAllGatewayPayments.js";
import { recoverGatewayOrder } from "./gatewayOrderRecovery.js";

const createRecoveryError = (message, statusCode = 409) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// Validate Gateway Payment Details

const isValidGatewayPayment = (item, payment) =>
  item &&
  item.order_id === payment.razorpayOrderId &&
  item.amount === payment.amount &&
  item.currency === payment.currency &&
  typeof item.id === "string" &&
  /^pay_[A-Za-z0-9]+$/.test(item.id);

// Check Cancelled Reservation

const isCancelledReservation = (order, payment) =>
  order.orderStatus === ORDER_STATUS.CANCELLED &&
  order.paymentStatus === PAYMENT_STATUS.CANCELLED &&
  order.inventoryStatus === INVENTORY_STATUS.RELEASED &&
  payment.status === PAYMENT_STATUS.CANCELLED;

// Recover Test Payment

export const recoverTestPayment = async ({ userId, orderId }) => {
  // Restrict To Sandbox Environment

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST ||
    !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw createRecoveryError("Test payment recovery is unavailable", 503);
  }

  // Validate Identifiers

  if (
    !mongoose.isObjectIdOrHexString(orderId) ||
    !mongoose.isObjectIdOrHexString(userId)
  ) {
    throw createRecoveryError("Invalid order information", 400);
  }

  // Verify Customer Ownership

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
    paymentMethod: PAYMENT_METHOD.RAZORPAY,
  }).lean();

  if (!order) {
    throw createRecoveryError("Order not found", 404);
  }

  // Find Existing Payment

  let payment = await Payment.findOne({
    order: order._id,
    user: userId,
    method: PAYMENT_METHOD.RAZORPAY,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
    attemptNumber: 1,
  }).lean();

  if (!payment) {
    throw createRecoveryError("Payment not found", 404);
  }

  // Already Confirmed

  if (
    order.orderStatus === ORDER_STATUS.CONFIRMED &&
    order.paymentStatus === PAYMENT_STATUS.PAID &&
    order.inventoryStatus === INVENTORY_STATUS.DEDUCTED &&
    payment.status === PAYMENT_STATUS.PAID
  ) {
    return {
      status: "confirmed",
      requiresReview: false,
      message: "Payment already confirmed",
    };
  }

  // Recover an existing gateway order without creating a new one

  if (
    order.orderStatus === ORDER_STATUS.PENDING &&
    order.paymentStatus === PAYMENT_STATUS.PENDING &&
    order.inventoryStatus === INVENTORY_STATUS.RESERVED &&
    payment.status === PAYMENT_STATUS.PENDING &&
    !payment.razorpayOrderId &&
    [GATEWAY_ORDER_STATUS.CREATING, GATEWAY_ORDER_STATUS.UNKNOWN].includes(
      payment.gatewayOrderStatus,
    )
  ) {
    const recoveredPayment = await recoverGatewayOrder({
      order,
      payment,
      userId,
    });

    if (recoveredPayment) {
      payment = recoveredPayment;
    }
  }

  // Validate Gateway Order Reference

  if (
    payment.gatewayOrderStatus !== GATEWAY_ORDER_STATUS.CREATED ||
    !payment.razorpayOrderId
  ) {
    return {
      status: "pending",
      requiresReview: false,
      canResume: false,
      message: "Gateway order initialization is not confirmed",
    };
  }

  // Fetch Gateway Payment History

  const gateway = getRazorpayClient();

  const gatewayPayments = await fetchAllGatewayPayments(
    (gatewayOrderId, options) =>
      gateway.fetchOrderPayments(gatewayOrderId, options),

    payment.razorpayOrderId,
  );

  // Reject Invalid Gateway Records

  if (gatewayPayments.some((item) => !item || typeof item !== "object")) {
    throw createRecoveryError("Invalid gateway payment history", 503);
  }

  // Detect Captured Or Potentially Captured Payments

  const capturedPayments = gatewayPayments.filter(
    (item) => item.status === "captured" || item.captured === true,
  );

  // Validate Captured Payments

  const invalidCapturedPayments = capturedPayments.filter(
    (item) =>
      !isValidGatewayPayment(item, payment) ||
      item.status !== "captured" ||
      item.captured !== true,
  );

  if (invalidCapturedPayments.length > 0) {
    const canRecordAll = invalidCapturedPayments.every(
      (item) =>
        typeof item.id === "string" && /^pay_[A-Za-z0-9]+$/.test(item.id),
    );

    if (!canRecordAll) {
      throw createRecoveryError(
        "Invalid captured payment identifier; manual investigation required",
        503,
      );
    }

    await Promise.all(
      invalidCapturedPayments.map((item) =>
        recordPaymentForReview({
          orderId: String(order._id),

          paymentId: String(payment._id),

          razorpayPaymentId: item.id,

          razorpayOrderId: payment.razorpayOrderId,

          reason: "Captured gateway payment details do not match local records",
        }),
      ),
    );

    return {
      status: "review",
      requiresReview: true,
      canResume: false,
      message: "Captured payment mismatch recorded for review",
    };
  }

  // Multiple Captured Payments Require Review

  if (capturedPayments.length > 1) {
    await Promise.all(
      capturedPayments.map((item) =>
        recordPaymentForReview({
          orderId: String(order._id),

          paymentId: String(payment._id),

          razorpayPaymentId: item.id,

          razorpayOrderId: payment.razorpayOrderId,

          reason: "Multiple captured payments found for the same gateway order",
        }),
      ),
    );

    return {
      status: "review",
      requiresReview: true,
      canResume: false,
      message: "Multiple captured payments recorded for review",
    };
  }

  // Reconcile Captured Payment

  if (capturedPayments.length === 1) {
    const result = await reconcileCapturedPayment({
      orderId: String(order._id),

      razorpayPaymentId: capturedPayments[0].id,
    });

    if (result.requiresReview) {
      return {
        status: "review",
        requiresReview: true,
        canResume: false,
        message: "Payment requires reconciliation review",
      };
    }

    if (!result.success) {
      throw createRecoveryError(
        "Payment reconciliation could not be completed",
        503,
      );
    }

    return {
      status: "confirmed",
      requiresReview: false,
      canResume: false,
      message: "Payment successfully recovered",
    };
  }

  // Validate Remaining Gateway Payment Records

  if (gatewayPayments.some((item) => !isValidGatewayPayment(item, payment))) {
    return {
      status: "pending",
      requiresReview: false,
      canResume: false,
      message: "Gateway payment details require investigation",
    };
  }

  // Check Whether All Existing Attempts Failed

  const allPaymentsFailed = gatewayPayments.every(
    (item) => item.status === "failed" && item.captured === false,
  );

  // Reload Local State After Gateway Lookup

  const [currentOrder, currentPayment] = await Promise.all([
    Order.findOne({
      _id: order._id,
      user: userId,
    }).lean(),

    Payment.findOne({
      _id: payment._id,
      order: order._id,
      user: userId,
    }).lean(),
  ]);

  if (!currentOrder || !currentPayment) {
    throw createRecoveryError("Order or payment state is unavailable", 503);
  }

  // Ensure Gateway Reference Has Not Changed

  if (
    currentPayment.razorpayOrderId !== payment.razorpayOrderId ||
    currentPayment.amount !== payment.amount ||
    currentPayment.currency !== payment.currency ||
    currentPayment.providerMode !== PAYMENT_PROVIDER_MODE.TEST ||
    currentPayment.gatewayOrderStatus !== GATEWAY_ORDER_STATUS.CREATED
  ) {
    throw createRecoveryError("Payment state changed. Please check again", 409);
  }

  // Check Whether Payment Was Confirmed Concurrently

  if (
    currentOrder.orderStatus === ORDER_STATUS.CONFIRMED &&
    currentOrder.paymentStatus === PAYMENT_STATUS.PAID &&
    currentOrder.inventoryStatus === INVENTORY_STATUS.DEDUCTED &&
    currentPayment.status === PAYMENT_STATUS.PAID
  ) {
    return {
      status: "confirmed",
      requiresReview: false,
      canResume: false,
      message: "Payment already confirmed",
    };
  }

  // Handle Cancelled Local Reservation

  if (isCancelledReservation(currentOrder, currentPayment)) {
    if (!allPaymentsFailed) {
      return {
        status: "review",
        requiresReview: true,
        canResume: false,
        message:
          "Reservation was cancelled locally, but gateway payment state requires investigation",
      };
    }

    return {
      status: "cancelled",
      requiresReview: false,
      canResume: false,
      payment: null,
      message: "Expired payment reservation was released",
    };
  }

  // Check Whether Existing Payment Can Be Resumed

  const canResume =
    currentOrder.orderStatus === ORDER_STATUS.PENDING &&
    currentOrder.paymentStatus === PAYMENT_STATUS.PENDING &&
    currentOrder.inventoryStatus === INVENTORY_STATUS.RESERVED &&
    currentPayment.status === PAYMENT_STATUS.PENDING &&
    !currentPayment.razorpayPaymentId &&
    currentOrder.reservationExpiresAt instanceof Date &&
    currentOrder.reservationExpiresAt > new Date() &&
    allPaymentsFailed;

  // Return Pending Payment State

  return {
    status: "pending",

    requiresReview: false,

    canResume,

    message: canResume
      ? "Payment can be resumed"
      : "Payment is awaiting resolution",

    payment: canResume
      ? {
          providerMode: PAYMENT_PROVIDER_MODE.TEST,

          keyId: process.env.RAZORPAY_KEY_ID,

          razorpayOrderId: currentPayment.razorpayOrderId,

          amount: currentPayment.amount,

          currency: currentPayment.currency,
        }
      : null,
  };
};
