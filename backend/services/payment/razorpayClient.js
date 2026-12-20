import Razorpay from "razorpay";

import { createGatewayAdapter } from "./gatewayAdapter.js";

import { isSandboxPaymentEnabled } from "../../config/sandboxPayment.js";

let gatewayClient = null;
let testGatewayClientOverride = null;

export const setTestGatewayClient = (client = null) => {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Test gateway override is only allowed in test environment");
  }

  testGatewayClientOverride = client ? createGatewayAdapter(client) : null;
};

export const getRazorpayClient = () => {
  if (process.env.NODE_ENV === "test" && testGatewayClientOverride) {
    return testGatewayClientOverride;
  }

  if (gatewayClient) return gatewayClient;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay test credentials are not configured");
  }

  if (!keyId.startsWith("rzp_test_")) {
    throw new Error("Only Razorpay test credentials are supported");
  }

  const razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  // Validate Refund Environment

  const ensureTestRefundAllowed = () => {
    if (!isSandboxPaymentEnabled() || process.env.PAYMENT_MODE !== "test") {
      throw new Error("Test refund is unavailable");
    }
  };

  gatewayClient = createGatewayAdapter({
    // Create Razorpay Order

    createOrder: async (orderData) => await razorpay.orders.create(orderData),

    // Fetch Specific Payment

    fetchPayment: async (paymentId) => await razorpay.payments.fetch(paymentId),

    // Fetch Payments Associated With Order

    fetchOrderPayments: async (orderId, options = {}) => {
      if ((options.skip ?? 0) !== 0) {
        throw new Error(
          "Order payment pagination is not supported by the installed Razorpay SDK",
        );
      }

      return await razorpay.orders.fetchPayments(orderId);
    },

    // Fetch Existing Gateway Orders

    fetchOrders: async (options = {}) => await razorpay.orders.all(options),

    // Create Sandbox Refund

    createRefund: async (paymentId, refundData) => {
      ensureTestRefundAllowed();

      return await razorpay.payments.refund(paymentId, refundData);
    },

    // Fetch Specific Refund

    fetchRefund: async (paymentId, refundId) => {
      ensureTestRefundAllowed();

      return await razorpay.payments.fetchRefund(paymentId, refundId);
    },

    // Fetch Existing Payment Refunds

    fetchPaymentRefunds: async (paymentId, options = {}) => {
      ensureTestRefundAllowed();

      return await razorpay.payments.fetchMultipleRefund(paymentId, options);
    },
  });

  return gatewayClient;
};
