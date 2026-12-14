import { recoverTestPayment } from "../services/payment/testPaymentRecoveryService.js";

export const recoverTestPaymentController = async (req, res) => {
  try {
    const result = await recoverTestPayment({
      userId: String(req.user._id),
      orderId: req.params.orderId,
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error("Test payment recovery error:", error);

    const statusCode =
      Number.isInteger(error.statusCode) &&
      error.statusCode >= 400 &&
      error.statusCode < 600
        ? error.statusCode
        : 500;

    return res.status(statusCode).json({
      message:
        statusCode >= 500
          ? "Unable to recover payment right now"
          : error.message,
    });
  }
};
