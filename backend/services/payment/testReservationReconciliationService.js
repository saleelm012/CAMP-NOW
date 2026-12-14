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

import { getRazorpayClient } from "./razorpayClient.js";

const MAX_PAGES = 20;
const PAGE_SIZE = 100;

const isExpiredReservation = (order, now = new Date()) =>
  order?.paymentMethod === PAYMENT_METHOD.RAZORPAY &&
  order?.orderStatus === ORDER_STATUS.PENDING &&
  order?.paymentStatus === PAYMENT_STATUS.PENDING &&
  order?.inventoryStatus === INVENTORY_STATUS.RESERVED &&
  order?.reservationExpiresAt instanceof Date &&
  order.reservationExpiresAt <= now;

const getGatewayPayments = async (gatewayOrderId) => {
  const gateway = getRazorpayClient();

  const payments = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const response = await gateway.fetchOrderPayments(gatewayOrderId, {
      count: PAGE_SIZE,
      skip: page * PAGE_SIZE,
    });

    if (
      !response ||
      !Array.isArray(response.items) ||
      !Number.isSafeInteger(response.count)
    ) {
      throw new Error("Invalid gateway payment response");
    }

    payments.push(...response.items);

    // Stop only when the gateway reports no more records.
    if (response.items.length < PAGE_SIZE) {
      if (response.count < PAGE_SIZE) {
        return payments;
      }

      // Avoid assuming an incomplete response is exhaustive.
      throw new Error("Incomplete gateway payment page");
    }

    if (response.items.length === 0) {
      return payments;
    }
  }

  throw new Error("Gateway payment pagination limit reached");
};

export const inspectExpiredTestReservation = async (orderId) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new Error("Invalid order ID");
  }

  const order = await Order.findById(orderId).lean();

  if (!order) {
    return {
      action: "skip",
      reason: "Order not found",
    };
  }

  if (!isExpiredReservation(order)) {
    return {
      action: "skip",
      reason: "Order is not an expired pending reservation",
    };
  }

  const payment = await Payment.findOne({
    order: order._id,
    user: order.user,
    method: PAYMENT_METHOD.RAZORPAY,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
    attemptNumber: 1,
  }).lean();

  if (!payment) {
    return {
      action: "hold",
      reason: "Test payment record not found",
    };
  }

  if (payment.status !== PAYMENT_STATUS.PENDING) {
    return {
      action: "hold",
      reason: "Payment state requires review",
    };
  }

  if (
    payment.gatewayOrderStatus !== GATEWAY_ORDER_STATUS.CREATED ||
    !payment.razorpayOrderId
  ) {
    return {
      action: "hold",
      reason: "Gateway order creation is incomplete or uncertain",
    };
  }

  let gatewayPayments;

  try {
    gatewayPayments = await getGatewayPayments(payment.razorpayOrderId);
  } catch (error) {
    console.error("Gateway reconciliation lookup failed:", error.message);

    return {
      action: "hold",
      reason: "Unable to establish gateway payment state",
    };
  }

  const mismatchedPayments = gatewayPayments.filter(
    (item) =>
      item.order_id !== payment.razorpayOrderId ||
      item.currency !== payment.currency ||
      item.amount !== payment.amount,
  );

  if (mismatchedPayments.length > 0) {
    return {
      action: "hold",
      reason: "Gateway payment details mismatch",
    };
  }

  const capturedPayments = gatewayPayments.filter(
    (item) => item.status === "captured",
  );

  if (capturedPayments.length > 0) {
    return {
      action: "reconcile_captured",
      reason: "Captured payment requires reconciliation",
      paymentIds: capturedPayments.map((item) => item.id),
    };
  }

  // Authorized, pending and other uncertain states
  // must not trigger stock release.

  return {
    action: "hold",
    reason:
      gatewayPayments.length === 0
        ? "No payments found; absence is not proof of finality"
        : "Payment outcome is not safely finalized",
  };
};
