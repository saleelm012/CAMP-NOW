
import { useState, useEffect, useCallback, useRef } from "react";

import {
  getAdminOrderDetails,
  updateAdminOrderStatus,
  reviewOrderReturn,
  completeOrderReturn,
  processOrderRefund,
} from "../../services/adminOrderService.js";

import { ORDER_STATUS_TRANSITIONS } from "../constants/orderConstants.js";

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

        const response = await getAdminOrderDetails(
          orderId,
          controller.signal,
        );

        if (
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        setOrder(response.order);
      } catch (error) {
        if (
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        setError(
          error.message || "Failed to fetch order details",
        );

        setOrder(null);
      } finally {
        if (
          !controller.signal.aborted &&
          requestId === requestIdRef.current
        ) {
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

  const isCurrentOrder = Boolean(
    order && order._id === orderId,
  );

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
      (
        order.orderStatus === "cancelled" ||
        (
          order.orderStatus === "returned" &&
          order.returnRequest?.status === "completed"
        )
      ),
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
    async ({
      status,
      note = "",
      paymentReceived = false,
    }) => {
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
    [
      orderId,
      order,
      loading,
      error,
      executeOrderAction,
    ],
  );

  // Review Return Request

  const reviewReturn = useCallback(
    async ({ status, adminNote = "" }) => {
      if (!canReviewReturn) {
        throw new Error(
          "This return request cannot be reviewed",
        );
      }

      if (!["approved", "rejected"].includes(status)) {
        throw new Error("Invalid return review status");
      }

      const normalizedNote =
        typeof adminNote === "string"
          ? adminNote.trim()
          : "";

      if (normalizedNote.length > 500) {
        throw new Error(
          "Admin note cannot exceed 500 characters",
        );
      }

      if (status === "rejected" && !normalizedNote) {
        throw new Error(
          "Please provide a rejection reason",
        );
      }

      return executeOrderAction(() =>
        reviewOrderReturn(orderId, {
          status,
          adminNote: normalizedNote,
        }),
      );
    },
    [
      orderId,
      canReviewReturn,
      executeOrderAction,
    ],
  );

  // Complete Return Request

  const completeReturn = useCallback(
    async ({
      productReceived,
      restoreStock,
      note = "",
    }) => {
      if (!canCompleteReturn) {
        throw new Error(
          "This return request cannot be completed",
        );
      }

      if (productReceived !== true) {
        throw new Error(
          "Please confirm that the product has been received",
        );
      }

      if (typeof restoreStock !== "boolean") {
        throw new Error(
          "Please select a stock restoration option",
        );
      }

      const normalizedNote =
        typeof note === "string" ? note.trim() : "";

      if (normalizedNote.length > 500) {
        throw new Error(
          "Note cannot exceed 500 characters",
        );
      }

      if (!restoreStock && !normalizedNote) {
        throw new Error(
          "Please provide a reason for not restoring stock",
        );
      }

      return executeOrderAction(() =>
        completeOrderReturn(orderId, {
          productReceived,
          restoreStock,
          note: normalizedNote,
        }),
      );
    },
    [
      orderId,
      canCompleteReturn,
      executeOrderAction,
    ],
  );

  // Process Order Refund

  const processRefund = useCallback(
    async ({
      refundConfirmed = false,
      note = "",
    } = {}) => {
      if (!canProcessRefund) {
        throw new Error(
          "This order is not eligible for refund processing",
        );
      }

      const normalizedNote =
        typeof note === "string" ? note.trim() : "";

      if (normalizedNote.length > 300) {
        throw new Error(
          "Refund note cannot exceed 300 characters",
        );
      }

      if (order.paymentMethod === "COD") {
        if (refundConfirmed !== true) {
          throw new Error(
            "Please confirm that the manual refund has been completed",
          );
        }

        if (!normalizedNote) {
          throw new Error(
            "Please provide a refund confirmation note",
          );
        }
      }

      return executeOrderAction(() =>
        processOrderRefund(orderId, {
          refundConfirmed,
          note: normalizedNote,
        }),
      );
    },
    [
      orderId,
      order,
      canProcessRefund,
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

    updateStatus,
    reviewReturn,
    completeReturn,
    processRefund,
    refreshOrder,
  };
};

export default useAdminOrderDetails;
