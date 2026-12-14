import Order from "../models/Order.js";
import Payment from "../models/Payment.js";

import paymentConfig from "../config/payment.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
} from "../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../constants/paymentGatewayConstants.js";

import { expireTestOrderReservation } from "../services/payment/testReservationExpiryService.js";

import { inspectCancelledTestPayment } from "../services/payment/lateTestPaymentReconciliationService.js";

import { reconcileCapturedPayment } from "../services/payment/capturedPaymentReconciliationService.js";

// Job Configuration

const INTERVAL_MS = 5 * 60 * 1000;

const BATCH_SIZE = 10;

const INITIAL_BACKOFF_MS = 5 * 60 * 1000;

const MAX_BACKOFF_MS = 30 * 60 * 1000;

let intervalId = null;

let isRunning = false;

let lastPendingOrderId = null;

let lastCancelledPaymentId = null;

let consecutiveRateLimits = 0;

let nextAllowedRunAt = 0;

// Validate Test Environment

const isTestEnvironment = () =>
  ["development", "test"].includes(process.env.NODE_ENV) &&
  paymentConfig.mode === PAYMENT_PROVIDER_MODE.TEST &&
  process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_");

// Detect Gateway Rate Limit

const isRateLimitError = (error) =>
  Number(error?.statusCode) === 429 ||
  Number(error?.status) === 429 ||
  Number(error?.response?.status) === 429;

// Apply Rate Limit Backoff

const applyRateLimitBackoff = () => {
  consecutiveRateLimits++;

  const delay = Math.min(
    INITIAL_BACKOFF_MS * 2 ** Math.min(consecutiveRateLimits - 1, 10),

    MAX_BACKOFF_MS,
  );

  nextAllowedRunAt = Date.now() + delay;

  console.warn(
    `Razorpay rate limit reached. Reconciliation paused for ${delay / 60000} minutes.`,
  );
};

// Reset Backoff

const resetBackoff = () => {
  consecutiveRateLimits = 0;

  nextAllowedRunAt = 0;
};

// Process Expired Reservations

const processExpiredTestReservations = async () => {
  const orders = await Order.find({
    paymentMethod: PAYMENT_METHOD.RAZORPAY,

    orderStatus: ORDER_STATUS.PENDING,

    paymentStatus: PAYMENT_STATUS.PENDING,

    inventoryStatus: INVENTORY_STATUS.RESERVED,

    reservationExpiresAt: {
      $lte: new Date(),
    },

    ...(lastPendingOrderId ? { _id: { $gt: lastPendingOrderId } } : {}),
  })
    .sort({ _id: 1 })
    .limit(BATCH_SIZE)
    .select("_id")
    .lean();

  let inspectedCount = 0;
  let holdCount = 0;
  let capturedCount = 0;
  let releasedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (const order of orders) {
    try {
      const result = await expireTestOrderReservation(order._id);

      inspectedCount++;

      switch (result.action) {
        case "hold":
          holdCount++;
          break;

        case "reconcile_captured":
          capturedCount++;

          for (const razorpayPaymentId of result.paymentIds) {
            await reconcileCapturedPayment({
              orderId: String(order._id),
              razorpayPaymentId,
            });
          }

          break;

        case "released":
          releasedCount++;
          break;

        default:
          skippedCount++;
      }
    } catch (error) {
      if (isRateLimitError(error)) {
        throw error;
      }

      failedCount++;

      console.error(
        "Test reservation reconciliation failed:",
        String(order._id),
        error?.message || error?.error?.description || "Unknown error",
      );
    }

    lastPendingOrderId = order._id;
  }

  // Rotate Through Eligible Orders

  if (orders.length < BATCH_SIZE) {
    lastPendingOrderId = null;
  }

  return {
    inspectedCount,
    holdCount,
    capturedCount,
    releasedCount,
    skippedCount,
    failedCount,
  };
};

// Process Cancelled Test Payments

const processCancelledTestPayments = async () => {
  const payments = await Payment.find({
    method: PAYMENT_METHOD.RAZORPAY,

    providerMode: PAYMENT_PROVIDER_MODE.TEST,

    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,

    status: PAYMENT_STATUS.CANCELLED,

    attemptNumber: 1,

    ...(lastCancelledPaymentId ? { _id: { $gt: lastCancelledPaymentId } } : {}),
  })
    .sort({ _id: 1 })
    .limit(BATCH_SIZE)
    .select("_id")
    .lean();

  let inspectedCount = 0;
  let reviewCount = 0;
  let failedCount = 0;

  for (const payment of payments) {
    try {
      const result = await inspectCancelledTestPayment(payment._id);

      if (result.action !== "skip") {
        inspectedCount++;

        reviewCount += result.reviewCount || 0;
      }
    } catch (error) {
      if (isRateLimitError(error)) {
        throw error;
      }

      failedCount++;

      console.error(
        "Late test payment reconciliation failed:",
        String(payment._id),
        error?.message || error?.error?.description || "Unknown error",
      );
    }

    lastCancelledPaymentId = payment._id;
  }

  // Rotate Through Cancelled Payments

  if (payments.length < BATCH_SIZE) {
    lastCancelledPaymentId = null;
  }

  return {
    inspectedCount,
    reviewCount,
    failedCount,
  };
};

// Run Test Payment Reconciliation Job

export const runTestPaymentReconciliationJob = async () => {
  if (!isTestEnvironment()) return;

  // Prevent Overlapping Executions

  if (isRunning) return;

  // Respect Rate Limit Cooldown

  if (Date.now() < nextAllowedRunAt) return;

  isRunning = true;

  try {
    // Process Expired Pending Reservations

    try {
      const result = await processExpiredTestReservations();

      if (result.inspectedCount > 0 || result.failedCount > 0) {
        console.log("Test reservation reconciliation result:", result);
      }
    } catch (error) {
      if (isRateLimitError(error)) {
        throw error;
      }

      console.error(
        "Expired test reservation processing failed:",
        error?.message || error?.error?.description || "Unknown error",
      );
    }

    // Detect Late Payments On Cancelled Orders

    try {
      const result = await processCancelledTestPayments();

      if (result.inspectedCount > 0 || result.failedCount > 0) {
        console.log("Late test payment reconciliation result:", result);
      }
    } catch (error) {
      if (isRateLimitError(error)) {
        throw error;
      }

      console.error(
        "Cancelled test payment processing failed:",
        error?.message || error?.error?.description || "Unknown error",
      );
    }

    // Reset Cooldown After Cycle Without Detected 429

    resetBackoff();
  } catch (error) {
    if (isRateLimitError(error)) {
      applyRateLimitBackoff();
    } else {
      console.error(
        "Test payment reconciliation job failed:",
        error?.message || error?.error?.description || "Unknown error",
      );
    }
  } finally {
    isRunning = false;
  }
};

// Start Test Payment Reconciliation Job

export const startTestPaymentReconciliationJob = () => {
  if (!isTestEnvironment()) return;

  // Prevent Duplicate Intervals

  if (intervalId !== null) return;

  // Execute Every Five Minutes

  intervalId = setInterval(() => {
    void runTestPaymentReconciliationJob();
  }, INTERVAL_MS);

  console.log("Test payment reconciliation job started (5-minute interval)");
};

// Stop Test Payment Reconciliation Job

export const stopTestPaymentReconciliationJob = () => {
  if (intervalId === null) return;

  clearInterval(intervalId);

  intervalId = null;

  lastPendingOrderId = null;

  lastCancelledPaymentId = null;

  resetBackoff();

  console.log("Test payment reconciliation job stopped");
};
