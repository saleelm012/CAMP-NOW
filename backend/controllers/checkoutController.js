import { getPaymentAvailability } from "../config/sandboxPayment.js";
import { getCheckoutSummary } from "../services/checkoutService.js";

// Get Customer Checkout Summary

export const getCheckout = async (req, res) => {
  try {
    const userId = req.user._id;

    const { addressId = null } = req.query;

    // Generate Checkout Summary

    const checkout = await getCheckoutSummary(userId, addressId);

    // Return Checkout Response

    return res.status(200).json({
      message: "Checkout summary fetched successfully",
      checkout: { ...checkout, paymentAvailability: getPaymentAvailability() },
    });
  } catch (error) {
    // Handle Expected Errors

    if ([400, 404, 409].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    // Handle Unexpected Errors

    console.error("Checkout error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
