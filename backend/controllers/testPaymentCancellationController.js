import {
  cancelPendingTestReservation,
} from "../services/payment/testReservationExpiryService.js";

export const cancelTestPaymentController = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    // Verify Authenticated Customer

    if (!req.user?._id) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    // Cancel Pending Test Reservation

    const result = await cancelPendingTestReservation({
      userId: String(req.user._id),
      orderId: req.params.orderId,
    });

    // Reservation Successfully Released

    if (result.action === "released") {
      return res.status(200).json({
        success: true,
        status: "cancelled",
        orderId: result.orderId,
        message: result.message,
      });
    }

    // Captured Payment Found

    if (result.action === "reconcile_captured") {
      return res.status(409).json({
        success: false,
        status: "recovery_required",
        message:
          "Payment has been captured. Please check your payment status.",
      });
    }

    // Uncertain Payment State

    if (result.action === "hold") {
      return res.status(409).json({
        success: false,
        status: "pending",
        message: result.reason,
      });
    }

    // Reservation State Changed

    if (result.action === "skip") {
      return res.status(409).json({
        success: false,
        status: "state_changed",
        message:
          "Reservation state has changed. Please refresh your order status.",
      });
    }

    // Unexpected Service Response

    return res.status(500).json({
      success: false,
      message: "Unable to cancel payment reservation",
    });
  } catch (error) {
    console.error(
      "Test payment cancellation error:",
      error.message,
    );

    const statusCode =
      Number.isInteger(error.statusCode) &&
      error.statusCode >= 400 &&
      error.statusCode < 600
        ? error.statusCode
        : 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode >= 500
          ? "Unable to cancel payment reservation right now"
          : error.message,
    });
  }
};