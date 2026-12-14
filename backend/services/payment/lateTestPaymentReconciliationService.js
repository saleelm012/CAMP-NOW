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

import { getRazorpayClient } from "./razorpayClient.js";

import { fetchAllGatewayPayments } from "./fetchAllGatewayPayments.js";

import { recordPaymentForReview } from "./paymentReconciliationReviewService.js";

export const inspectCancelledTestPayment = async (paymentId) => {
  // Restrict To Test Environment

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST ||
    !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_")
  ) {
    throw new Error("Late test payment reconciliation is unavailable");
  }

  // Find Cancelled Test Payment

  const payment = await Payment.findOne({
    _id: paymentId,
    method: PAYMENT_METHOD.RAZORPAY,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,
    status: PAYMENT_STATUS.CANCELLED,
    attemptNumber: 1,
  }).lean();

  if (!payment || !payment.razorpayOrderId) {
    return { action: "skip" };
  }

  // Verify Cancelled Order

  const order = await Order.findOne({
    _id: payment.order,
    user: payment.user,
    paymentMethod: PAYMENT_METHOD.RAZORPAY,
    orderStatus: ORDER_STATUS.CANCELLED,
    paymentStatus: PAYMENT_STATUS.CANCELLED,
    inventoryStatus: INVENTORY_STATUS.RELEASED,
  }).lean();

  if (!order) {
    return { action: "skip" };
  }

  // Fetch Gateway Payment History

  const gateway = getRazorpayClient();

  const gatewayPayments = await fetchAllGatewayPayments(
    (orderId, options) =>
      gateway.fetchOrderPayments(orderId, options),

    payment.razorpayOrderId,
  );

  let reviewCount = 0;

  // Detect Late Captured Payments

  for (const item of gatewayPayments) {
    if (
      item?.status !== "captured" &&
      item?.captured !== true
    ) {
      continue;
    }

    if (
      typeof item.id !== "string" ||
      !/^pay_[A-Za-z0-9]+$/.test(item.id)
    ) {
      throw new Error("Invalid captured gateway payment ID");
    }

    // Validate Gateway Payment Details

    const isValid =
      item.order_id === payment.razorpayOrderId &&
      item.amount === payment.amount &&
      item.currency === payment.currency &&
      item.status === "captured" &&
      item.captured === true;

    // Record Late Payment For Manual Review

    await recordPaymentForReview({
      orderId: String(order._id),

      paymentId: String(payment._id),

      razorpayPaymentId: item.id,

      razorpayOrderId: payment.razorpayOrderId,

      reason: isValid
        ? "Payment captured after reservation cancellation"
        : "Late captured payment details require investigation",
    });

    reviewCount++;
  }

  return {
    action: reviewCount > 0 ? "review" : "no_capture",
    reviewCount,
  };
};