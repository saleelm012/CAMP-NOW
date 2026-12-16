import { useState, useRef } from "react";

import { cancelOrder } from "../services/orderService";

import { useNotification } from "../../../context/NotificationContext";

const VALID_REFUND_METHODS = ["original_payment", "wallet"];

const useCancelOrder = ({ orderId, onSuccess }) => {
  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");

  const cancellingRef = useRef(false);

  const { showNotification } = useNotification();

  // Cancel Customer Order

  const handleCancelOrder = async (reason, refundMethod) => {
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

    const normalizedReason =
      typeof reason === "string" ? reason.trim() : "";

    if (!normalizedReason || normalizedReason.length > 500) {
      const message = "Please provide a valid cancellation reason";

      setError(message);

      showNotification(message, "error");

      return false;
    }

    // Validate Optional Refund Method

    if (
      refundMethod !== undefined &&
      !VALID_REFUND_METHODS.includes(refundMethod)
    ) {
      const message = "Please select a valid refund method";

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
      // Send Cancellation Request With Refund Preference

      response = await cancelOrder(
        orderId,
        normalizedReason,
        refundMethod,
      );

      // Validate Cancellation Response

      if (
        String(response?.orderId) !== String(orderId) ||
        response?.orderStatus !== "cancelled"
      ) {
        throw new Error("Invalid cancellation response");
      }

      // Validate Selected Refund Preference

      if (
        refundMethod !== undefined &&
        response?.refundPreference !== refundMethod
      ) {
        throw new Error("Invalid cancellation refund preference");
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

    // Determine Wallet Refund Status

    const isWalletRefundCompleted =
      response.refundPreference === "wallet" &&
      response.paymentStatus === "refunded" &&
      response.refundStatus === "processed";

    const isWalletRefundPending =
      response.refundPreference === "wallet" &&
      response.paymentStatus === "refund_pending";

    // Determine Success Notification

    let successMessage =
      response.message || "Order cancelled successfully";

    if (isWalletRefundCompleted) {
      successMessage =
        "Order cancelled successfully. Simulated refund credited to your wallet.";
    } else if (isWalletRefundPending) {
      successMessage =
        "Order cancelled successfully. Your wallet refund is pending.";
    }

    // Show Success Notification

    showNotification(successMessage, "success");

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