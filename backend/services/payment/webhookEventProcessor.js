import { randomUUID } from "node:crypto";

import WebhookEvent, { WEBHOOK_STATUS } from "../../models/WebhookEvent.js";

import {
  MAX_ATTEMPTS,
  LEASE_DURATION_MS,
  RETRY_BASE_MS,
  RETRY_MAX_MS,
} from "../../constants/webhookConstants.js";

const createProcessingError = (message, statusCode = 409) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Calculate Retry Delay

const calculateRetryDelay = (attempts) => {
  const delay = RETRY_BASE_MS * Math.pow(2, Math.max(0, attempts - 1));

  return Math.min(delay, RETRY_MAX_MS);
};

// Atomically Claim Event

export const claimWebhookEvent = async (eventId) => {
  if (typeof eventId !== "string" || !eventId.trim()) {
    throw createProcessingError("Invalid webhook event ID", 400);
  }

  const now = new Date();

  const processingToken = randomUUID();

  const leaseExpiresAt = new Date(now.getTime() + LEASE_DURATION_MS);

  const event = await WebhookEvent.findOneAndUpdate(
    {
      eventId,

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
    },
    {
      $set: {
        status: WEBHOOK_STATUS.PROCESSING,
        processingToken,
        leaseExpiresAt,
        nextRetryAt: null,
        lastError: "",
      },

      $inc: {
        attempts: 1,
        __v: 1,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (event) {
    return {
      claimed: true,
      processingToken,
      event,
    };
  }

  const existing = await WebhookEvent.findOne({
    eventId,
  });

  if (!existing) {
    throw createProcessingError("Webhook event not registered", 404);
  }

  if (existing.status === WEBHOOK_STATUS.PROCESSED) {
    return {
      claimed: false,
      alreadyProcessed: true,
      event: existing,
    };
  }

  return {
    claimed: false,
    alreadyProcessed: false,

    inProgress: existing.status === WEBHOOK_STATUS.PROCESSING,

    retryPending:
      existing.status === WEBHOOK_STATUS.FAILED &&
      existing.attempts < MAX_ATTEMPTS,

    requiresReview: existing.attempts >= MAX_ATTEMPTS,

    event: existing,
  };
};

// Mark Successfully Processed

export const markWebhookProcessed = async ({ eventId, processingToken }) => {
  const now = new Date();

  const result = await WebhookEvent.updateOne(
    {
      eventId,
      status: WEBHOOK_STATUS.PROCESSING,
      processingToken,

      leaseExpiresAt: {
        $gt: now,
      },
    },
    {
      $set: {
        status: WEBHOOK_STATUS.PROCESSED,
        processedAt: now,
        lastError: "",
        processingToken: null,
        leaseExpiresAt: null,
        nextRetryAt: null,
      },

      $inc: {
        __v: 1,
      },
    },
  );

  if (result.modifiedCount !== 1) {
    throw createProcessingError("Webhook processing ownership expired");
  }

  return true;
};

// Mark Failed And Schedule Retry

export const markWebhookFailed = async ({
  eventId,
  processingToken,
  errorMessage,
}) => {
  const event = await WebhookEvent.findOne({
    eventId,
    status: WEBHOOK_STATUS.PROCESSING,
    processingToken,
  }).lean();

  if (!event) {
    return false;
  }

  const now = new Date();

  const nextRetryAt =
    event.attempts >= MAX_ATTEMPTS
      ? null
      : new Date(now.getTime() + calculateRetryDelay(event.attempts));

  const result = await WebhookEvent.updateOne(
    {
      _id: event._id,
      status: WEBHOOK_STATUS.PROCESSING,
      processingToken,
    },
    {
      $set: {
        status: WEBHOOK_STATUS.FAILED,

        lastError: String(errorMessage || "Unknown processing error").slice(
          0,
          500,
        ),

        processingToken: null,
        leaseExpiresAt: null,
        nextRetryAt,
      },

      $inc: {
        __v: 1,
      },
    },
  );

  return result.modifiedCount === 1;
};
