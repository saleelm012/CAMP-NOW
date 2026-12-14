import paymentConfig from "../../config/payment.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

// Validate Gateway Order Request

const validateGatewayOrderRequest = (amount, receipt) => {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid payment amount");
  }

  if (typeof receipt !== "string" || !receipt.trim() || receipt.length > 40) {
    throw new Error("Invalid payment receipt");
  }
};

// Create Razorpay Test Payment Order

export const createPaymentOrder = async ({
  amount,
  receipt,
  gatewayClient = null,
}) => {
  // Validate Gateway Order Request

  validateGatewayOrderRequest(amount, receipt);

  // Validate Payment Mode

  if (paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST) {
    throw new Error("Unsupported payment mode");
  }

  // Validate Gateway Client

  if (typeof gatewayClient?.createOrder !== "function") {
    throw new Error("Test gateway client is unavailable");
  }

  // Create Razorpay Gateway Order

  const gatewayOrder = await gatewayClient.createOrder({
    amount,
    currency: paymentConfig.currency,
    receipt,
  });

  // Validate Gateway Response

  if (
    !gatewayOrder ||
    typeof gatewayOrder.id !== "string" ||
    !gatewayOrder.id.startsWith("order_") ||
    gatewayOrder.amount !== amount ||
    gatewayOrder.currency !== paymentConfig.currency ||
    gatewayOrder.receipt !== receipt
  ) {
    throw new Error("Invalid gateway order response");
  }

  return gatewayOrder;
};
