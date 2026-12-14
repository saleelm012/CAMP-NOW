import { useState } from "react";

import { useNavigate, useParams } from "react-router-dom";

import { ArrowLeft, RefreshCw, Truck, AlertCircle } from "lucide-react";

import { useNotification } from "../../../../context/NotificationContext";

import useAdminOrderDetails from "../hooks/useAdminOrderDetails.js";

import OrderDetailsContent from "../components/OrderDetailsContent.jsx";
import OrderStatusBadge from "../components/OrderStatusBadge.jsx";
import OrderStatusModal from "../components/OrderStatusModal.jsx";

import OrderReturnActions from "../components/OrderReturnActions.jsx";
import ReturnReviewModal from "../components/ReturnReviewModal.jsx";
import ReturnCompletionModal from "../components/ReturnCompletionModal.jsx";
import RefundModal from "../components/RefundModal.jsx";

import { formatDateTime } from "../utils/orderFormatters.js";

const OrderDetailsSkeleton = () => {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-28 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-6">
        <div className="h-7 w-56 rounded-lg bg-neutral-800" />
        <div className="mt-3 h-4 w-44 rounded bg-neutral-800/70" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="h-72 rounded-2xl border border-neutral-800/90 bg-neutral-900/90" />

          <div className="h-56 rounded-2xl border border-neutral-800/90 bg-neutral-900/90" />
        </div>

        <div className="space-y-6">
          <div className="h-40 rounded-2xl border border-neutral-800/90 bg-neutral-900/90" />

          <div className="h-52 rounded-2xl border border-neutral-800/90 bg-neutral-900/90" />

          <div className="h-40 rounded-2xl border border-neutral-800/90 bg-neutral-900/90" />
        </div>
      </div>
    </div>
  );
};

const AdminOrderDetails = () => {
  const navigate = useNavigate();

  const { orderId } = useParams();

  const { showNotification } = useNotification();

  const [modalOrderId, setModalOrderId] = useState(null);

  const [returnModal, setReturnModal] = useState(null);

  const {
    order,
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
  } = useAdminOrderDetails(orderId);

  // Navigate Back

  const handleBack = () => {
    navigate("/admin/orders");
  };

  // Update Order Status

  const handleStatusUpdate = async (statusData) => {
    try {
      const response = await updateStatus(statusData);

      if (!response) return;

      setModalOrderId(null);

      showNotification(
        response.message || "Order status updated successfully",
        "success",
      );

      return response;
    } catch (error) {
      showNotification(
        error.message || "Failed to update order status",
        "error",
      );

      throw error;
    }
  };

  // Close Status Modal

  const handleCloseModal = () => {
    if (actionLoading) return;

    setModalOrderId(null);
  };

  // Open Return or Refund Modal

  const handleOpenReturnModal = (type) => {
    if (loading || actionLoading || error || !order) return;

    if (["approved", "rejected"].includes(type) && !canReviewReturn) {
      return;
    }

    if (type === "complete" && !canCompleteReturn) {
      return;
    }

    if (type === "refund" && !canProcessRefund) {
      return;
    }

    setModalOrderId(null);

    setReturnModal({
      orderId,
      type,
    });
  };

  // Close Return or Refund Modal

  const handleCloseReturnModal = () => {
    if (actionLoading) return;

    setReturnModal(null);
  };

  // Common Return Action Handler

  const handleReturnAction = async (
    action,
    data,
    successMessage,
    errorMessage,
  ) => {
    try {
      const response = await action(data);

      if (!response) {
        throw new Error(
          "Action is currently unavailable. Please refresh and try again.",
        );
      }

      setReturnModal(null);

      showNotification(response.message || successMessage, "success");

      return response;
    } catch (error) {
      showNotification(error.message || errorMessage, "error");

      throw error;
    }
  };

  // Approve or Reject Return

  const handleReturnReview = (reviewData) => {
    return handleReturnAction(
      reviewReturn,
      reviewData,
      "Return request reviewed successfully",
      "Failed to review return request",
    );
  };

  // Complete Return

  const handleReturnCompletion = (completionData) => {
    return handleReturnAction(
      completeReturn,
      completionData,
      "Return completed successfully",
      "Failed to complete return",
    );
  };

  // Process Refund

  const handleRefund = (refundData) => {
    return handleReturnAction(
      processRefund,
      refundData,
      "Refund processed successfully",
      "Failed to process refund",
    );
  };

  // Refresh Order

  const handleRefresh = () => {
    if (loading || actionLoading) return;

    setModalOrderId(null);

    setReturnModal(null);

    refreshOrder();
  };

  // Active Return Modal

  const activeReturnModal =
    returnModal?.orderId === orderId ? returnModal.type : null;

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      {/* Back and Refresh */}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={actionLoading}
          onClick={handleBack}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/90 px-4 py-2 text-sm font-semibold text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </button>

        <button
          type="button"
          disabled={loading || actionLoading}
          onClick={handleRefresh}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/90 px-4 py-2 text-sm font-semibold text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin text-[#E5A8B0]" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Loading */}

      {loading && <OrderDetailsSkeleton />}

      {/* Error */}

      {!loading && (error || !order) && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-red-900/40 bg-neutral-900/90 p-10 text-center sm:p-14">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-800/60 bg-red-950/60 text-red-400 shadow-inner">
            <AlertCircle size={26} />
          </div>

          <h2 className="text-lg font-bold text-white">Unable to load order</h2>

          <p className="mt-2 max-w-md text-sm text-red-400">
            {error || "Order details not found"}
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            className="mt-5 cursor-pointer rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#8B1D2C]/25 transition-all hover:bg-[#A32335]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Order Details */}

      {!loading && !error && order && (
        <>
          {/* Order Header */}

          <div className="relative overflow-hidden rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-6 shadow-xl sm:p-7">
            <div className="pointer-events-none absolute right-0 top-0 -mr-10 -mt-10 h-64 w-64 rounded-full bg-[#8B1D2C]/15 blur-3xl" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Order <span className="text-[#8B1D2C]">#{order.orderId}</span>
                  </h1>

                  <OrderStatusBadge
                    status={order.orderStatus}
                    variant="dark"
                  />
                </div>

                <p className="mt-2 text-sm text-neutral-400">
                  Placed on {formatDateTime(order.createdAt)}
                </p>
              </div>

              {allowedStatuses.length > 0 && (
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => {
                    setReturnModal(null);
                    setModalOrderId(orderId);
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#8B1D2C]/30 transition-all hover:bg-[#A32335] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Truck size={18} />
                  Update Status
                </button>
              )}
            </div>
          </div>

          {/* Return and Refund Actions */}

          <OrderReturnActions
            canReviewReturn={canReviewReturn}
            canCompleteReturn={canCompleteReturn}
            canProcessRefund={canProcessRefund}
            actionLoading={actionLoading}
            onApprove={() => handleOpenReturnModal("approved")}
            onReject={() => handleOpenReturnModal("rejected")}
            onComplete={() => handleOpenReturnModal("complete")}
            onRefund={() => handleOpenReturnModal("refund")}
          />

          {/* Details Content */}

          <OrderDetailsContent order={order} />

          {/* Status Update Modal */}

          {modalOrderId === orderId && (
            <OrderStatusModal
              key={order._id}
              order={order}
              allowedStatuses={allowedStatuses}
              actionLoading={actionLoading}
              onClose={handleCloseModal}
              onConfirm={handleStatusUpdate}
            />
          )}

          {/* Return Review Modal */}

          {canReviewReturn &&
            ["approved", "rejected"].includes(activeReturnModal) && (
              <ReturnReviewModal
                key={`${order._id}-${activeReturnModal}`}
                order={order}
                status={activeReturnModal}
                actionLoading={actionLoading}
                onClose={handleCloseReturnModal}
                onConfirm={handleReturnReview}
              />
            )}

          {/* Return Completion Modal */}

          {canCompleteReturn && activeReturnModal === "complete" && (
            <ReturnCompletionModal
              key={`${order._id}-complete`}
              order={order}
              actionLoading={actionLoading}
              onClose={handleCloseReturnModal}
              onConfirm={handleReturnCompletion}
            />
          )}

          {/* Refund Modal */}

          {canProcessRefund && activeReturnModal === "refund" && (
            <RefundModal
              key={`${order._id}-refund`}
              order={order}
              actionLoading={actionLoading}
              onClose={handleCloseReturnModal}
              onConfirm={handleRefund}
            />
          )}
        </>
      )}
    </div>
  );
};

export default AdminOrderDetails;
