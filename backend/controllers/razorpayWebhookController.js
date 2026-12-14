import paymentConfig from "../config/payment.js";

import { verifyRazorpayWebhookSignature } from "../services/payment/verifyRazorpayWebhookSignature.js";

import { registerWebhookEvent } from "../services/payment/webhookEventService.js";

import {
  claimWebhookEvent,
  markWebhookProcessed,
  markWebhookFailed,
} from "../services/payment/webhookEventProcessor.js";

import { handleRazorpayWebhookEvent } from "../services/payment/razorpayWebhookEventHandler.js";

const getWebhookDetails = (payload, eventId) => {
  const payment = payload?.payload?.payment?.entity;

  return {
    eventId,
    eventType: payload.event,
    paymentId: typeof payment?.id === "string" ? payment.id : "",
    gatewayOrderId:
      typeof payment?.order_id === "string" ? payment.order_id : "",
  };
};

export const handleRazorpayWebhook = async (req, res) => {
  // Restrict processing to the sandbox environment.

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== "test"
  ) {
    return res.status(503).json({
      message: "Test webhook processing is disabled",
    });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return res.status(503).json({
      message: "Webhook verification is unavailable",
    });
  }

  if (!Buffer.isBuffer(req.body)) {
    return res.status(400).json({
      message: "Invalid webhook request body",
    });
  }

  const signature = req.get("x-razorpay-signature");

  const isValid = verifyRazorpayWebhookSignature({
    rawBody: req.body,
    signature,
    webhookSecret,
  });

  if (!isValid) {
    return res.status(400).json({
      message: "Invalid webhook signature",
    });
  }

  let payload;

  try {
    payload = JSON.parse(req.body.toString("utf8"));
  } catch {
    return res.status(400).json({
      message: "Invalid webhook JSON",
    });
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    typeof payload.event !== "string"
  ) {
    return res.status(400).json({
      message: "Invalid webhook payload",
    });
  }

  const eventId = req.get("x-razorpay-event-id");

  if (typeof eventId !== "string" || !eventId.trim() || eventId.length > 256) {
    return res.status(400).json({
      message: "Missing or invalid webhook event ID",
    });
  }

  const details = {
    ...getWebhookDetails(payload, eventId),
    payload,
  };

  let claim = null;

  try {
    // Persist the verified event before processing.

    await registerWebhookEvent(details);

    // Atomically claim processing ownership.

    claim = await claimWebhookEvent(eventId);

    if (!claim.claimed) {
      if (claim.alreadyProcessed) {
        return res.status(200).json({
          message: "Webhook already processed",
        });
      }

      // Do not acknowledge unfinished processing as success.

      return res.status(503).json({
        message: "Webhook processing is pending",
      });
    }

    // Process the verified event.

    const result = await handleRazorpayWebhookEvent(payload);

    if (!result.handled) {
      // Unsupported events are intentionally ignored.
      // They have not changed any payment state.
      await markWebhookProcessed({
        eventId,
        processingToken: claim.processingToken,
      });

      return res.status(200).json({
        message: "Webhook event ignored",
      });
    }

    // This is safe only if reconciliation has either
    // confirmed the order or durably saved a review record.

    await markWebhookProcessed({
      eventId,
      processingToken: claim.processingToken,
    });

    return res.status(200).json({
      message: result.requiresReview
        ? "Payment recorded for reconciliation review"
        : "Webhook processed successfully",
    });
  } catch (error) {
    console.error("Razorpay webhook processing failed:", error.message);

    if (claim?.claimed) {
      try {
        await markWebhookFailed({
          eventId,
          processingToken: claim.processingToken,
          errorMessage: error.message,
        });
      } catch (markError) {
        console.error("Unable to record webhook failure:", markError.message);
      }
    }

    return res.status(503).json({
      message: "Webhook processing could not be completed",
    });
  }
};
