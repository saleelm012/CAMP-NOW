
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verify the signature returned by Razorpay Checkout.
 * This does not by itself confirm that payment was captured.
 */
export const verifyRazorpaySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  keySecret,
}) => {
  if (
    typeof razorpayOrderId !== "string" ||
    !/^order_[A-Za-z0-9]+$/.test(razorpayOrderId) ||
    typeof razorpayPaymentId !== "string" ||
    !/^pay_[A-Za-z0-9]+$/.test(razorpayPaymentId) ||
    typeof razorpaySignature !== "string" ||
    !/^[a-fA-F0-9]{64}$/.test(razorpaySignature) ||
    typeof keySecret !== "string" ||
    !keySecret
  ) {
    return false;
  }

  const expectedSignature = createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest();

  const receivedSignature = Buffer.from(
    razorpaySignature,
    "hex",
  );

  return (
    expectedSignature.length === receivedSignature.length &&
    timingSafeEqual(expectedSignature, receivedSignature)
  );
};
