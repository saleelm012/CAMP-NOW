import { useState, useRef } from "react";

import { cancelOrder } from "../services/orderService";

import { useNotification } from "../../../context/NotificationContext";

const useCancelOrder = ({ orderId, onSuccess }) => {
  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");

  const cancellingRef = useRef(false);

  const { showNotification } = useNotification();

  // Cancel Customer Order

  const handleCancelOrder = async (reason) => {
    // Prevent Duplicate Requests

    if (cancellingRef.current) {
      return false;
    }

    // Validate Order ID

    if (!orderId) {
      showNotification("Order information unavailable", "error");

      return false;
    }

    // Validate Cancellation Reason

    const normalizedReason = typeof reason === "string" ? reason.trim() : "";

    if (!normalizedReason || normalizedReason.length > 500) {
      const message = "Please provide a valid cancellation reason";

      setError(message);

      showNotification(message, "error");

      return false;
    }

    // Start Cancellation

    cancellingRef.current = true;

    setCancelling(true);

    setError("");

    let response;

    try {
      // Send Cancellation Request

      response = await cancelOrder(orderId, normalizedReason);

      // Validate Cancellation Response

      if (
        String(response?.orderId) !== String(orderId) ||
        response?.orderStatus !== "cancelled"
      ) {
        throw new Error("Invalid cancellation response");
      }
    } catch (err) {
      // Handle Cancellation Error

      const message =
        err.response?.data?.message ||
        "Unable to confirm cancellation. Please refresh your order.";

      setError(message);

      showNotification(message, "error");

      return false;
    } finally {
      cancellingRef.current = false;

      setCancelling(false);
    }

    // Show Success Notification

    showNotification(
      response.message || "Order cancelled successfully",
      "success",
    );

    // Refresh Order Details

    onSuccess?.();

    return true;
  };

  // Clear Cancellation Error

  const clearError = () => {
    setError("");
  };

  return {
    cancelling,
    error,
    handleCancelOrder,
    clearError,
  };
};

export default useCancelOrder;
