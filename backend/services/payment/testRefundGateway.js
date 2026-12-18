import { randomUUID } from "node:crypto";

import { isSandboxPaymentEnabled } from "../../config/sandboxPayment.js";

export const simulateTestRefund = async ({
  paymentId,
  requestId,
  amount,
  currency,
}) => {
  if (!isSandboxPaymentEnabled() || process.env.PAYMENT_MODE !== "test") {
    throw new Error("Test refund simulation is unavailable");
  }

  if (
    !paymentId ||
    !requestId ||
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    currency !== "INR"
  ) {
    throw new Error("Invalid refund details");
  }

  return {
    id: `sim_refund_${randomUUID()}`,
    paymentId,
    requestId,
    amount,
    currency,
    status: "processed",
    simulated: true,
    processedAt: new Date(),
  };
};
