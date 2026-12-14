import WebhookEvent from "../../models/WebhookEvent.js";

export const registerWebhookEvent = async ({
  eventId,
  eventType,
  paymentId = "",
  gatewayOrderId = "",
  payload,
}) => {
  if (
    typeof eventId !== "string" ||
    !eventId.trim() ||
    typeof eventType !== "string" ||
    !eventType.trim() ||
    !payload ||
    typeof payload !== "object" ||
    payload.event !== eventType
  ) {
    const error = new Error("Invalid webhook event");
    error.statusCode = 400;
    throw error;
  }

  // Persist a minimal, verified event representation.
  const storedPayload = {
    event: eventType,
    payload: {
      payment: {
        entity: {
          id: paymentId,
          order_id: gatewayOrderId,
        },
      },
    },
  };

  try {
    const event = await WebhookEvent.create({
      eventId,
      eventType,
      paymentId,
      gatewayOrderId,
      payload: storedPayload,
    });

    return {
      event,
      isDuplicate: false,
    };
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const existingEvent = await WebhookEvent.findOne({
      eventId,
    });

    if (!existingEvent) {
      throw error;
    }

    // Reject conflicting duplicate webhook events
    if (
      existingEvent.eventType !== eventType ||
      existingEvent.paymentId !== paymentId ||
      existingEvent.gatewayOrderId !== gatewayOrderId
    ) {
      const conflictError = new Error("Conflicting webhook event ID");

      conflictError.statusCode = 409;

      throw conflictError;
    }

    return {
      event: existingEvent,
      isDuplicate: true,
    };
  }
};
