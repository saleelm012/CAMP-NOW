import mongoose from "mongoose";

export const WEBHOOK_STATUS = Object.freeze({
  RECEIVED: "received",
  PROCESSING: "processing",
  PROCESSED: "processed",
  FAILED: "failed",
});

const webhookEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      immutable: true,
    },

    provider: {
      type: String,
      enum: ["razorpay"],
      default: "razorpay",
      immutable: true,
    },

    eventType: {
      type: String,
      required: true,
      immutable: true,
    },

    paymentId: {
      type: String,
      default: "",
    },

    gatewayOrderId: {
      type: String,
      default: "",
    },

    // Store only fields needed for replay.
    // Do not store the entire webhook payload.
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(WEBHOOK_STATUS),
      default: WEBHOOK_STATUS.RECEIVED,
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    processingToken: {
      type: String,
      default: null,
    },

    leaseExpiresAt: {
      type: Date,
      default: null,
    },

    nextRetryAt: {
      type: Date,
      default: null,
    },

    lastError: {
      type: String,
      default: "",
      maxlength: 500,
    },

    processedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

webhookEventSchema.index({
  status: 1,
  nextRetryAt: 1,
});

webhookEventSchema.index({
  status: 1,
  leaseExpiresAt: 1,
});

const WebhookEvent = mongoose.model("WebhookEvent", webhookEventSchema);

export default WebhookEvent;
