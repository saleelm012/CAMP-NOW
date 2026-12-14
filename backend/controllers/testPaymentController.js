import { verifyTestPayment as verifyPaymentService } from "../services/payment/testPaymentVerificationService.js";

export const verifyTestPayment = async (req, res) => {
  try {
    const { orderId } = req.params;

    const userId = req.user?._id;

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      req.body ?? {};

    const result = await verifyPaymentService({
      orderId,
      userId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    return res.status(result.requiresReview ? 202 : 200).json({
      success: result.success,
      requiresReview: result.requiresReview,
      message: result.message,
      alreadyVerified: result.alreadyVerified,
      order: result.order,
    });
  } catch (error) {
    console.error("Test payment verification failed:", error);

    const statusCode =
      Number.isInteger(error.statusCode) &&
      error.statusCode >= 400 &&
      error.statusCode < 500
        ? error.statusCode
        : 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Unable to verify payment. Please check your order status."
          : error.message,
    });
  }
};
