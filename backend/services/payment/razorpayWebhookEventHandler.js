import Payment from "../../models/Payment.js";

import { PAYMENT_METHOD } from "../../constants/orderConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import { reconcileCapturedPayment } from "./capturedPaymentReconciliationService.js";

const webhookError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const handleRazorpayWebhookEvent = async (event) => {
  if (!event || typeof event !== "object") {
    throw webhookError("Invalid webhook event");
  }

  // Handle only captured-payment events for now.

  if (event.event !== "payment.captured") {
    return {
      handled: false,
      reason: "Unsupported webhook event",
    };
  }

  const gatewayPayment = event.payload?.payment?.entity;

  const paymentId = gatewayPayment?.id;
  const gatewayOrderId = gatewayPayment?.order_id;

  if (
    typeof paymentId !== "string" ||
    !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
    typeof gatewayOrderId !== "string" ||
    !/^order_[A-Za-z0-9]+$/.test(gatewayOrderId)
  ) {
    throw webhookError("Invalid captured payment payload");
  }

  // Find the corresponding local Test Mode payment.

  const payment = await Payment.findOne({
    razorpayOrderId: gatewayOrderId,
    method: PAYMENT_METHOD.RAZORPAY,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
  })
    .select("order")
    .lean();

  if (!payment) {
    // Do not acknowledge an unknown captured payment
    // as successfully reconciled.

    throw webhookError("Captured payment requires investigation", 409);
  }

  // Reconciliation independently fetches payment
  // from the gateway and validates its details.

  const result = await reconcileCapturedPayment({
    orderId: String(payment.order),
    razorpayPaymentId: paymentId,
  });

 if (result.requiresReview) {
  return {
    handled: true,
    requiresReview: true,
    paymentId,
    orderId: result.orderId,
  };
}

if (!result.success) {
  throw webhookError(
    "Captured payment reconciliation failed",
    409,
  );
}

return {
  handled: true,
  requiresReview: false,
  paymentId,
  orderId: result.orderId,
  alreadyProcessed: result.alreadyProcessed,
};
};
