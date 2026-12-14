import WebhookEvent, { WEBHOOK_STATUS } from "../models/WebhookEvent.js";

import paymentConfig from "../config/payment.js";

import { MAX_ATTEMPTS } from "../constants/webhookConstants.js";

import {
  claimWebhookEvent,
  markWebhookProcessed,
  markWebhookFailed,
} from "../services/payment/webhookEventProcessor.js";

import { handleRazorpayWebhookEvent } from "../services/payment/razorpayWebhookEventHandler.js";

const INTERVAL_MS = 30 * 1000;

const BATCH_SIZE = 25;

let intervalId = null;

let isRunning = false;

// Execute Webhook Retry Job

export const runWebhookRetryJob = async () => {
  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== "test"
  ) {
    return;
  }

  // Prevent Overlapping Executions

  if (isRunning) return;

  isRunning = true;

  try {
    const now = new Date();

    const events = await WebhookEvent.find({
      attempts: {
        $lt: MAX_ATTEMPTS,
      },

      $or: [
        {
          status: WEBHOOK_STATUS.RECEIVED,
        },

        {
          status: WEBHOOK_STATUS.FAILED,
          nextRetryAt: {
            $lte: now,
          },
        },

        {
          status: WEBHOOK_STATUS.FAILED,
          nextRetryAt: null,
        },

        {
          status: WEBHOOK_STATUS.PROCESSING,
          leaseExpiresAt: {
            $lte: now,
          },
        },
      ],
    })
      .sort({ createdAt: 1 })
      .limit(BATCH_SIZE)
      .select("eventId payload")
      .lean();

    for (const event of events) {
      let claim;

      try {
        claim = await claimWebhookEvent(event.eventId);

        if (!claim.claimed) continue;

        if (!event.payload) {
          throw new Error("Stored webhook payload missing");
        }

        const result = await handleRazorpayWebhookEvent(event.payload);

        // Both confirmed payments and durable review records
        // are considered handled outcomes.

        if (!result.handled) {
          console.log("Unsupported webhook event ignored:", event.eventId);
        }

        await markWebhookProcessed({
          eventId: event.eventId,
          processingToken: claim.processingToken,
        });
      } catch (error) {
        console.error("Webhook retry failed:", event.eventId, error.message);

        if (claim?.claimed) {
          try {
            await markWebhookFailed({
              eventId: event.eventId,
              processingToken: claim.processingToken,
              errorMessage: error.message,
            });
          } catch (markError) {
            console.error("Webhook failure update failed:", markError.message);
          }
        }
      }
    }
  } catch (error) {
    console.error("Webhook retry job failed:", error.message);
  } finally {
    isRunning = false;
  }
};

// Start Webhook Retry Job

export const startWebhookRetryJob = () => {
  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== "test"
  ) {
    return;
  }

  // Prevent Duplicate Intervals

  if (intervalId !== null) return;

  // Execute Immediately

  void runWebhookRetryJob();

  // Schedule Repeated Execution

  intervalId = setInterval(() => {
    void runWebhookRetryJob();
  }, INTERVAL_MS);

  console.log("Webhook retry job started");
};

// Stop Webhook Retry Job

export const stopWebhookRetryJob = () => {
  if (intervalId === null) return;

  clearInterval(intervalId);

  intervalId = null;

  console.log("Webhook retry job stopped");
};
