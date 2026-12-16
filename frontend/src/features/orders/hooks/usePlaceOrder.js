import { useState, useRef, useContext, useEffect } from "react";

import { placeOrder, recoverOrder } from "../services/orderService";

import { generateIdempotencyKey } from "../utils/generateIdempotencyKey";

import {
  saveOrderAttempt,
  getOrderAttempt,
  clearOrderAttempt,
} from "../utils/orderAttemptStorage";

import {
  classifyOrderError,
  ORDER_ERROR_TYPES,
} from "../utils/classifyOrderError";

import { useNotification } from "../../../context/NotificationContext";

import CartContext from "../../cart/context/CartContext";

const VALID_PAYMENT_METHODS = ["COD", "RAZORPAY", "WALLET"];

const usePlaceOrder = (userId) => {
  const { showNotification } = useNotification();

  const { refreshCart } = useContext(CartContext);

  const [placingOrder, setPlacingOrder] = useState(false);

  const [error, setError] = useState("");

  const [pendingAttempt, setPendingAttempt] = useState(null);

  const [storageError, setStorageError] = useState("");

  const [initializedUserId, setInitializedUserId] = useState(null);

  const [shouldRefreshCheckout, setShouldRefreshCheckout] = useState(false);

  const [shouldRefreshWallet, setShouldRefreshWallet] = useState(false);

  const gatewayCooldownRef = useRef(0);

  const requestInProgressRef = useRef(false);

  const orderAttemptRef = useRef(null);

  const completedOrderRef = useRef(null);

  const initializing = !userId || initializedUserId !== userId;

  // Restore Pending Order Attempt

  useEffect(() => {
    gatewayCooldownRef.current = 0;

    orderAttemptRef.current = null;

    completedOrderRef.current = null;

    setPendingAttempt(null);

    setStorageError("");

    setError("");

    setShouldRefreshCheckout(false);

    setShouldRefreshWallet(false);

    setInitializedUserId(null);

    if (!userId) return;

    try {
      const attempt = getOrderAttempt(userId);

      orderAttemptRef.current = attempt;

      setPendingAttempt(attempt);
    } catch {
      setStorageError(
        "Unable to restore your previous order attempt. Please contact support.",
      );
    } finally {
      setInitializedUserId(userId);
    }
  }, [userId]);

  // Handle Order Error

  const handleError = (message, type = "error") => {
    setError(message);

    showNotification(message, type);
  };

  // Check Gateway Cooldown

  const isGatewayCoolingDown = () => {
    const seconds = Math.ceil((gatewayCooldownRef.current - Date.now()) / 1000);

    if (seconds <= 0) return false;

    handleError(
      `Payment gateway is temporarily unavailable. Try again in ${seconds} seconds.`,
      "warning",
    );

    return true;
  };

  // Save Pending Attempt

  const persistAttempt = (attempt) => {
    const savedAttempt = saveOrderAttempt(userId, attempt);

    orderAttemptRef.current = savedAttempt;

    setPendingAttempt(savedAttempt);

    return savedAttempt;
  };

  // Remove Pending Attempt

  const removeAttempt = () => {
    try {
      clearOrderAttempt(userId);

      orderAttemptRef.current = null;

      setPendingAttempt(null);

      return true;
    } catch {
      setStorageError(
        "Unable to clear the saved order attempt. Please contact support.",
      );

      return false;
    }
  };

  // Handle Successful Order

  const handleOrderSuccess = async (response) => {
    completedOrderRef.current = response.order;

    removeAttempt();

    setError("");

    setShouldRefreshCheckout(false);

    setShouldRefreshWallet(false);

    // Refresh Customer Cart

    try {
      const refreshed = await refreshCart();

      if (!refreshed) {
        console.warn("Order completed, but cart refresh was not completed");
      }
    } catch (refreshError) {
      console.error("Cart refresh failed:", refreshError);
    }

    showNotification("Order placed successfully", "success");

    return {
      ...response,

      outcome: "completed",
    };
  };

  // Handle Pending Online Payment

  const handlePendingPayment = (response) => {
    setError("");

    setShouldRefreshCheckout(false);

    setShouldRefreshWallet(false);

    return {
      ...response,

      outcome: "payment_pending",
    };
  };

  // Handle Cancelled Order

  const handleCancelledOrder = (response) => {
    const cleared = removeAttempt();

    if (cleared) {
      setShouldRefreshCheckout(true);
    }

    handleError(
      "Your previous order was cancelled. Please refresh your checkout.",
      "warning",
    );

    return {
      ...response,

      outcome: "cancelled",
    };
  };

  // Handle Order Response

  const handleOrderResponse = async (response) => {
    const order = response?.order;

    if (!order?._id || !order.orderId) {
      throw new Error("Invalid order response");
    }

    // Validate Original Payment Method

    if (
      orderAttemptRef.current &&
      order.paymentMethod !== orderAttemptRef.current.paymentMethod
    ) {
      throw new Error("Order payment method mismatch");
    }

    // Handle Cancelled Order

    if (
      order.orderStatus === "cancelled" &&
      order.inventoryStatus === "released" &&
      order.paymentStatus === "cancelled"
    ) {
      return handleCancelledOrder(response);
    }

    // Handle Cash On Delivery

    if (
      order.paymentMethod === "COD" &&
      order.orderStatus === "confirmed" &&
      order.inventoryStatus === "deducted" &&
      order.paymentStatus === "pending"
    ) {
      return await handleOrderSuccess(response);
    }

    // Handle Wallet Payment

    if (
      order.paymentMethod === "WALLET" &&
      order.orderStatus === "confirmed" &&
      order.paymentStatus === "paid" &&
      order.inventoryStatus === "deducted"
    ) {
      return await handleOrderSuccess(response);
    }

    // Handle Online Payment

    if (order.paymentMethod === "RAZORPAY") {
      // Successful Online Payment

      if (
        order.orderStatus === "confirmed" &&
        order.paymentStatus === "paid" &&
        order.inventoryStatus === "deducted"
      ) {
        return await handleOrderSuccess(response);
      }

      // Pending Online Payment

      if (
        order.orderStatus === "pending" &&
        order.paymentStatus === "pending" &&
        order.inventoryStatus === "reserved"
      ) {
        return handlePendingPayment(response);
      }
    }

    // Preserve Attempt For Unexpected Order States

    throw new Error("Unexpected order status");
  };

  // Handle Request Failure

  const handleRequestFailure = (err, isRetry = false) => {
    const classifiedError = classifyOrderError(err);

    const {
      type,
      message,
      shouldRefreshCheckout: refreshRequired,
      shouldRefreshWallet: walletRefreshRequired,
    } = classifiedError;

    // Request Wallet Balance Refresh

    if (walletRefreshRequired) {
      setShouldRefreshWallet(true);
    }

    // Gateway Rate Limit

    if (type === ORDER_ERROR_TYPES.RATE_LIMITED) {
      const seconds = Number(classifiedError.retryAfter);

      const delay = Number.isFinite(seconds) && seconds > 0 ? seconds : 60;

      gatewayCooldownRef.current = Math.max(
        gatewayCooldownRef.current,
        Date.now() + delay * 1000,
      );

      // Preserve the original attempt:
      // a 429 alone does not prove no order exists.

      handleError(
        `${message} Please wait ${Math.ceil(delay)} seconds before retrying. Your original order attempt is saved.`,
        "warning",
      );

      return;
    }

    // Active Payment Reservation Conflict

    if (type === ORDER_ERROR_TYPES.ACTIVE_RESERVATION) {
      // Clear Only A Rejected Initial Attempt

      if (!isRetry) {
        const cleared = removeAttempt();

        if (cleared) {
          setShouldRefreshCheckout(true);
        }

        handleError(message, "warning");

        return;
      }

      // Preserve Previously Unresolved Attempt

      handleError(
        `${message} Your previous order attempt is still saved. Please resolve the existing payment and check your original order status.`,
        "warning",
      );

      return;
    }

    // Clear Only A Known Initial Request Failure

    if (!isRetry && type === ORDER_ERROR_TYPES.CORRECTABLE) {
      const cleared = removeAttempt();

      if (cleared) {
        setShouldRefreshCheckout(refreshRequired);
      }

      handleError(message, "warning");

      return;
    }

    // Authentication Required

    if (type === ORDER_ERROR_TYPES.AUTH_REQUIRED) {
      handleError(
        "Please sign in again to confirm your order status.",
        "warning",
      );

      return;
    }

    // Idempotency Conflict

    if (type === ORDER_ERROR_TYPES.CONFLICT) {
      handleError(
        "An order conflict was detected. Please check your previous order.",
        "warning",
      );

      return;
    }

    // Preserve Unresolved Attempts

    if (type === ORDER_ERROR_TYPES.CORRECTABLE) {
      handleError(
        `${message} Your previous order attempt is still saved. Please check its status or contact support.`,
        "warning",
      );

      return;
    }

    // Network Errors / Unexpected Server Errors

    handleError(
      "Unable to confirm your order status. Please check your order or retry safely.",
      "warning",
    );
  };

  // Handle Place Order

  const submitOrder = async ({
    addressId,
    paymentMethod,
    checkoutFingerprint,
  }) => {
    // Prevent Duplicate Requests

    if (
      requestInProgressRef.current ||
      completedOrderRef.current ||
      initializing ||
      storageError
    ) {
      return null;
    }

    setError("");

    setShouldRefreshCheckout(false);

    setShouldRefreshWallet(false);

    // Prevent New Orders While An Attempt Is Pending

    if (orderAttemptRef.current) {
      handleError(
        "Please resolve your previous order attempt first.",
        "warning",
      );

      return null;
    }

    // Validate Delivery Address

    if (!addressId) {
      handleError("Please select a delivery address", "warning");

      return null;
    }

    // Validate Payment Method

    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      handleError("Please select a valid payment method", "warning");

      return null;
    }

    // Check Razorpay Gateway Cooldown

    if (paymentMethod === "RAZORPAY" && isGatewayCoolingDown()) {
      return null;
    }

    // Validate Checkout Fingerprint

    if (
      typeof checkoutFingerprint !== "string" ||
      !/^[a-f0-9]{64}$/.test(checkoutFingerprint)
    ) {
      setShouldRefreshCheckout(true);

      handleError(
        "Please refresh your checkout before placing an order.",
        "warning",
      );

      return null;
    }

    // Lock Request

    requestInProgressRef.current = true;

    setPlacingOrder(true);

    try {
      let attempt;

      // Persist Attempt Before Sending Request

      try {
        attempt = persistAttempt({
          addressId,

          paymentMethod,

          checkoutFingerprint,

          idempotencyKey: generateIdempotencyKey(),
        });
      } catch {
        const message =
          "Unable to safely save your order attempt. Order was not submitted.";

        setStorageError(message);

        handleError(message);

        return null;
      }

      // Place Order

      const response = await placeOrder(attempt);

      return await handleOrderResponse(response);
    } catch (err) {
      handleRequestFailure(err);

      return null;
    } finally {
      requestInProgressRef.current = false;

      setPlacingOrder(false);
    }
  };

  // Check Or Retry Pending Order

  const resolvePendingOrder = async (retry = false) => {
    if (
      requestInProgressRef.current ||
      completedOrderRef.current ||
      initializing ||
      storageError
    ) {
      return null;
    }

    const attempt = orderAttemptRef.current;

    if (!attempt) {
      return null;
    }

    requestInProgressRef.current = true;

    setPlacingOrder(true);

    setError("");

    setShouldRefreshCheckout(false);

    setShouldRefreshWallet(false);

    try {
      // Check Whether Order Already Exists

      const recovery = await recoverOrder(attempt.idempotencyKey);

      if (recovery?.found === true) {
        return await handleOrderResponse(recovery);
      }

      // Validate Recovery Response

      if (recovery?.found !== false) {
        throw new Error("Invalid order recovery response");
      }

      // Status Check Only

      if (!retry) {
        handleError(
          "Order is not confirmed yet. You can retry your original order safely.",
          "warning",
        );

        return null;
      }

      // Check Razorpay Gateway Cooldown

      if (attempt.paymentMethod === "RAZORPAY" && isGatewayCoolingDown()) {
        return null;
      }

      // Retry Original Request With Same Key And Fingerprint

      const response = await placeOrder(attempt);

      return await handleOrderResponse(response);
    } catch (err) {
      handleRequestFailure(err, true);

      return null;
    } finally {
      requestInProgressRef.current = false;

      setPlacingOrder(false);
    }
  };

  // Check Pending Order Status

  const checkOrderStatus = () => {
    return resolvePendingOrder(false);
  };

  // Retry Pending Order

  const retryOrder = () => {
    return resolvePendingOrder(true);
  };

  return {
    placingOrder,

    error,

    storageError,

    initializing,

    pendingAttempt,

    hasPendingAttempt: Boolean(pendingAttempt),

    shouldRefreshCheckout,

    shouldRefreshWallet,

    submitOrder,

    checkOrderStatus,

    retryOrder,
  };
};

export default usePlaceOrder;
