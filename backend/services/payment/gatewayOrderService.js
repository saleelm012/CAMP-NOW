import paymentConfig from "../../config/payment.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../../constants/paymentGatewayConstants.js";

import { createPaymentOrder } from "./paymentGateway.js";

import { getRazorpayClient } from "./razorpayClient.js";

// Prepare Razorpay Test Gateway Order

export const prepareGatewayOrder = async ({ amount, receipt }) => {
  // Validate Payment Mode

  if (paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST) {
    throw new Error("Unsupported payment mode");
  }

  // Initialize Razorpay Client

  const gatewayClient = getRazorpayClient();

  // Create Gateway Order

  const gatewayOrder = await createPaymentOrder({
    amount,
    receipt,
    gatewayClient,
  });

  return {
    razorpayOrderId: gatewayOrder.id,
    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,
  };
};
