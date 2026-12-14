import { createHmac, timingSafeEqual } from "node:crypto";

export const verifyRazorpayWebhookSignature = ({
  rawBody,
  signature,
  webhookSecret,
}) => {
  if (
    !Buffer.isBuffer(rawBody) ||
    typeof signature !== "string" ||
    !/^[a-fA-F0-9]{64}$/.test(signature) ||
    typeof webhookSecret !== "string" ||
    !webhookSecret
  ) {
    return false;
  }

  const expectedSignature = createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest();

  const receivedSignature = Buffer.from(signature, "hex");

  return (
    expectedSignature.length === receivedSignature.length &&
    timingSafeEqual(expectedSignature, receivedSignature)
  );
};
