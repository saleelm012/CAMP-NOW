import { useState, useRef } from "react";

import { requestReturn } from "../services/orderService";

import { useNotification } from "../../../context/NotificationContext";

import { MAX_RETURN_REASON_LENGTH } from "../constants/returnConstants";

const useReturnOrder = ({ orderId, onSuccess }) => {
  const [requesting, setRequesting] = useState(false);

  const [error, setError] = useState("");

  const requestingRef = useRef(false);

  const { showNotification } = useNotification();

  const handleReturnOrder = async (reason) => {
    if (requestingRef.current) return false;

    if (!orderId) {
      showNotification("Order information unavailable", "error");

      return false;
    }

    const normalizedReason = typeof reason === "string" ? reason.trim() : "";

    if (
      !normalizedReason ||
      normalizedReason.length > MAX_RETURN_REASON_LENGTH
    ) {
      const message = "Please provide a valid return reason";

      setError(message);

      showNotification(message, "error");

      return false;
    }

    requestingRef.current = true;

    setRequesting(true);

    setError("");

    let response;

    try {
      response = await requestReturn(orderId, normalizedReason);

      if (
        String(response?.orderId) !== String(orderId) ||
        response?.orderStatus !== "delivered" ||
        response?.returnRequest?.status !== "requested"
      ) {
        throw new Error("Invalid return request response");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to confirm return request. Please refresh your order.";

      setError(message);

      showNotification(message, "error");

      return false;
    } finally {
      requestingRef.current = false;

      setRequesting(false);
    }

    showNotification(
      response.message || "Return request submitted successfully",
      "success",
    );

    onSuccess?.();

    return true;
  };

  const clearError = () => {
    setError("");
  };

  return {
    requesting,
    error,
    handleReturnOrder,
    clearError,
  };
};

export default useReturnOrder;
