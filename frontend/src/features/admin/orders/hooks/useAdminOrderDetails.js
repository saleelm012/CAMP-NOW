import { useState, useEffect, useCallback, useRef } from "react";

import {
  getAdminOrderDetails,
  updateAdminOrderStatus,
  reviewOrderReturn,
  completeOrderReturn,
  processOrderRefund,
} from "../../services/adminOrderService.js";

import { ORDER_STATUS_TRANSITIONS } from "../constants/orderConstants.js";

const REFUND_METHOD = Object.freeze({
  ORIGINAL_PAYMENT: "original_payment",
  WALLET: "wallet",
});

const useAdminOrderDetails = (orderId) => {
  const [order, setOrder] = useState(null);

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const updatingRef = useRef(false);

  const requestIdRef = useRef(0);

  // Fetch Order Details

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    if (!orderId) {
      setOrder(null);
      setError("Invalid order ID");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminOrderDetails(orderId, controller.signal);

        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return;
        }

        setOrder(response.order);
      } catch (error) {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return;
        }

        setError(error.message || "Failed to fetch order details");

        setOrder(null);
      } finally {
        if (!controller.signal.aborted && requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    return () => {
      controller.abort();

      requestIdRef.current++;
    };
  }, [orderId, refreshKey]);

  // Refresh Order Details

  const refreshOrder = useCallback(() => {
    if (updatingRef.current) return;

    setRefreshKey((previous) => previous + 1);
  }, []);

  // Validate Current Order

  const isCurrentOrder = Boolean(order && order._id === orderId);

  // Allowed Status Transitions

  const allowedStatuses = isCurrentOrder
    ? ORDER_STATUS_TRANSITIONS[order.orderStatus] || []
    : [];

  // Return Review Eligibility

  const canReviewReturn = Boolean(
    isCurrentOrder &&
    order.orderStatus === "delivered" &&
    order.returnRequest?.status === "requested",
  );

  // Return Completion Eligibility

  const canCompleteReturn = Boolean(
    isCurrentOrder &&
    order.orderStatus === "delivered" &&
    order.returnRequest?.status === "approved" &&
    order.inventoryStatus === "deducted" &&
    order.paymentStatus === "paid",
  );

  // Refund Eligibility

  const canProcessRefund = Boolean(
    isCurrentOrder &&
    order.paymentStatus === "refund_pending" &&
    (order.orderStatus === "cancelled" ||
      (order.orderStatus === "returned" &&
        order.returnRequest?.status === "completed")),
  );

  // Customer Refund Preference

  const preferredRefundMethod =
    order?.refundPreference?.method ?? REFUND_METHOD.ORIGINAL_PAYMENT;

  // Wallet Refund Eligibility

  const canProcessWalletRefund = Boolean(
    canProcessRefund &&
    (order?.paymentMethod === "COD" ||
      (order?.paymentMethod === "RAZORPAY" &&
        order?.paymentProviderMode === "test")) &&
    order?.refundOptions?.walletRefundEnabled === true &&
    order?.refundOptions?.canProcessWalletRefund === true,
  );

  // Common Order Action Handler

  const executeOrderAction = useCallback(
    async (action, { refresh = true } = {}) => {
      if (
        updatingRef.current ||
        loading ||
        error ||
        !order ||
        order._id !== orderId
      ) {
        return null;
      }

      updatingRef.current = true;

      setActionLoading(true);

      const requestId = ++requestIdRef.current;

      try {
        const response = await action();

        if (requestId === requestIdRef.current) {
          if (refresh) {
            setLoading(true);

            setRefreshKey((previous) => previous + 1);
          } else {
            setOrder(response.order);
          }
        }

        return response;
      } finally {
        updatingRef.current = false;

        setActionLoading(false);
      }
    },
    [orderId, order, loading, error],
  );

  // Update Order Status

  const updateStatus = useCallback(
    async ({ status, note = "", paymentReceived = false }) => {
      if (
        updatingRef.current ||
        loading ||
        error ||
        !order ||
        order._id !== orderId
      ) {
        return null;
      }

      const allowedTransitions =
        ORDER_STATUS_TRANSITIONS[order.orderStatus] || [];

      if (!allowedTransitions.includes(status)) {
        throw new Error("Invalid order status transition");
      }

      return executeOrderAction(
        () =>
          updateAdminOrderStatus(orderId, {
            status,
            note,
            paymentReceived,
          }),
        {
          refresh: false,
        },
      );
    },
    [orderId, order, loading, error, executeOrderAction],
  );

  // Review Return Request

  const reviewReturn = useCallback(
    async ({ status, adminNote = "" }) => {
      if (!canReviewReturn) {
        throw new Error("This return request cannot be reviewed");
      }

      if (!["approved", "rejected"].includes(status)) {
        throw new Error("Invalid return review status");
      }

      const normalizedNote =
        typeof adminNote === "string" ? adminNote.trim() : "";

      if (normalizedNote.length > 500) {
        throw new Error("Admin note cannot exceed 500 characters");
      }

      if (status === "rejected" && !normalizedNote) {
        throw new Error("Please provide a rejection reason");
      }

      return executeOrderAction(() =>
        reviewOrderReturn(orderId, {
          status,
          adminNote: normalizedNote,
        }),
      );
    },
    [orderId, canReviewReturn, executeOrderAction],
  );

  // Complete Return Request

  const completeReturn = useCallback(
    async ({ productReceived, restoreStock, note = "" }) => {
      if (!canCompleteReturn) {
        throw new Error("This return request cannot be completed");
      }

      if (productReceived !== true) {
        throw new Error("Please confirm that the product has been received");
      }

      if (typeof restoreStock !== "boolean") {
        throw new Error("Please select a stock restoration option");
      }

      const normalizedNote = typeof note === "string" ? note.trim() : "";

      if (normalizedNote.length > 500) {
        throw new Error("Note cannot exceed 500 characters");
      }

      if (!restoreStock && !normalizedNote) {
        throw new Error("Please provide a reason for not restoring stock");
      }

      return executeOrderAction(() =>
        completeOrderReturn(orderId, {
          productReceived,
          restoreStock,
          note: normalizedNote,
        }),
      );
    },
    [orderId, canCompleteReturn, executeOrderAction],
  );

  // Process Order Refund

  const processRefund = useCallback(
    async ({
      refundConfirmed = false,
      refundMethod = REFUND_METHOD.ORIGINAL_PAYMENT,
      customerConsentConfirmed = false,
      note = "",
    } = {}) => {
      // Validate Refund Eligibility

      if (!canProcessRefund) {
        throw new Error("This order is not eligible for refund processing");
      }

      // Validate Refund Method

      if (!Object.values(REFUND_METHOD).includes(refundMethod)) {
        throw new Error("Invalid refund method");
      }

      // Validate Payment Provider

      const isCOD = order.paymentMethod === "COD";

      const isTestPayment =
        order.paymentMethod === "RAZORPAY" &&
        order.paymentProviderMode === "test";

      if (!isCOD && !isTestPayment) {
        throw new Error("Unsupported or unknown payment provider");
      }

      // Validate Refund Note

      if (typeof note !== "string") {
        throw new Error("Invalid refund note");
      }

      const normalizedNote = note.trim();

      if (normalizedNote.length > 300) {
        throw new Error("Refund note cannot exceed 300 characters");
      }

      // Validate Wallet Refund

      if (refundMethod === REFUND_METHOD.WALLET) {
        if (!canProcessWalletRefund) {
          throw new Error(
            "Wallet refund is currently unavailable for this order",
          );
        }

        const selectedTime = new Date(
          order.refundPreference?.selectedAt ?? "",
        ).getTime();

        const hasStoredConsent =
          order.refundPreference?.method === REFUND_METHOD.WALLET &&
          Number.isFinite(selectedTime) &&
          selectedTime <= Date.now();

        if (
          !hasStoredConsent &&
          (customerConsentConfirmed !== true || !normalizedNote)
        ) {
          throw new Error("Customer consent and reference are required");
        }

        if (refundConfirmed !== true) {
          throw new Error("Please confirm the simulated wallet refund");
        }
      }

      // Validate Manual COD Refund

      if (isCOD && refundMethod === REFUND_METHOD.ORIGINAL_PAYMENT) {
        if (refundConfirmed !== true) {
          throw new Error("Please confirm the simulated COD refund");
        }

        if (!normalizedNote) {
          throw new Error("Please provide a refund confirmation note");
        }
      }
      // Execute Refund Action

      return executeOrderAction(() =>
        processOrderRefund(orderId, {
          refundConfirmed,
          refundMethod,
          customerConsentConfirmed,
          note: normalizedNote,
        }),
      );
    },
    [
      orderId,
      order,
      canProcessRefund,
      canProcessWalletRefund,
      executeOrderAction,
    ],
  );

  return {
    order: isCurrentOrder ? order : null,

    loading,
    actionLoading,
    error,

    allowedStatuses,

    canReviewReturn,
    canCompleteReturn,
    canProcessRefund,

    preferredRefundMethod,
    canProcessWalletRefund,

    updateStatus,
    reviewReturn,
    completeReturn,
    processRefund,
    refreshOrder,
  };
};

export default useAdminOrderDetails;
