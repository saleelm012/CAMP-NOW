import { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";

import { useParams, useOutletContext } from "react-router-dom";

import useOrderDetails from "../hooks/useOrderDetails";
import useCancelOrder from "../hooks/useCancelOrder";
import useReturnOrder from "../hooks/useReturnOrder";
import useInvoiceDownload from "../hooks/useInvoiceDownload";

import OrderDetailsHeader from "../components/details/OrderDetailsHeader";
import OrderDetailsItems from "../components/details/OrderDetailsItems";
import OrderDeliveryAddress from "../components/details/OrderDeliveryAddress";
import OrderPaymentDetails from "../components/details/OrderPaymentDetails";
import OrderPriceSummary from "../components/details/OrderPriceSummary";
import OrderDetailsSkeleton from "../components/details/OrderDetailsSkeleton";
import OrderDetailsError from "../components/details/OrderDetailsError";
import OrderTracking from "../components/details/OrderTracking";
import OrderActions from "../components/details/OrderActions";
import CancelOrderModal from "../components/details/CancelOrderModal";
import ReturnOrderModal from "../components/details/ReturnOrderModal";
import OrderReturnStatus from "../components/details/OrderReturnStatus";

import { canCancelOrder, canReturnOrder } from "../utils/orderStatusUtils";

// Order Details Content

const OrderDetailsContent = ({ userId, orderId }) => {
  const { order, loading, error, refreshOrder } = useOrderDetails(
    userId,
    orderId,
  );

  // Cancellation Modal State

  const [showCancelModal, setShowCancelModal] = useState(false);

  // Return Modal State

  const [showReturnModal, setShowReturnModal] = useState(false);

  // Cancellation Hook

  const {
    cancelling,
    error: cancellationError,
    handleCancelOrder,
    clearError: clearCancellationError,
  } = useCancelOrder({
    orderId,
    onSuccess: refreshOrder,
  });

  // Return Hook

  const {
    requesting,
    error: returnError,
    handleReturnOrder,
    clearError: clearReturnError,
  } = useReturnOrder({
    orderId,
    onSuccess: refreshOrder,
  });

  // Invoice Download

  const { downloading, handleDownloadInvoice } = useInvoiceDownload();

  const deliveredTime = order?.deliveredAt
    ? new Date(order.deliveredAt).getTime()
    : NaN;

  const canDownloadInvoice =
    ["delivered", "returned"].includes(order?.orderStatus) &&
    ["paid", "refund_pending", "refunded", "refund_failed"].includes(
      order?.paymentStatus,
    ) &&
    Number.isFinite(deliveredTime) &&
    deliveredTime <= Date.now();

  // Combined Action Loading State

  const actionLoading = cancelling || requesting;

  const isWalletOrder = order?.paymentMethod === "WALLET";

  // Determine Cancellation Refund Requirement

  const requiresCancellationRefund =
    order?.paymentMethod === "RAZORPAY" &&
    order?.paymentStatus === "paid" &&
    order?.paymentProviderMode === "test";

  // Backend-Driven Wallet Refund Eligibility

  const canSelectWalletRefund =
    order?.refundOptions?.walletRefundEnabled === true &&
    order?.refundOptions?.canSelectWalletRefund === true;

  // Open Cancellation Modal

  const handleOpenCancelModal = () => {
    if (loading || actionLoading || !canCancelOrder(order)) {
      return;
    }

    clearCancellationError();

    setShowCancelModal(true);
  };

  // Close Cancellation Modal

  const handleCloseCancelModal = () => {
    if (cancelling) return;

    setShowCancelModal(false);

    clearCancellationError();
  };

  // Confirm Order Cancellation

  const handleConfirmCancellation = async (reason, refundMethod) => {
    if (loading || actionLoading || !canCancelOrder(order)) {
      return;
    }

    const selectedRefundMethod = isWalletOrder
      ? "wallet"
      : requiresCancellationRefund
        ? (refundMethod ?? "original_payment")
        : undefined;

    const success = await handleCancelOrder(reason, selectedRefundMethod);

    if (success) {
      setShowCancelModal(false);
    }
  };

  // Open Return Modal

  const handleOpenReturnModal = () => {
    if (loading || actionLoading || !canReturnOrder(order)) {
      return;
    }

    clearReturnError();

    setShowReturnModal(true);
  };

  // Close Return Modal

  const handleCloseReturnModal = () => {
    if (requesting) return;

    setShowReturnModal(false);

    clearReturnError();
  };

  // Confirm Order Return

  const handleConfirmReturn = async (
    reason,
    refundMethod = "original_payment",
  ) => {
    if (loading || actionLoading || !canReturnOrder(order)) {
      return;
    }

    const selectedRefundMethod = isWalletOrder ? "wallet" : refundMethod;

    const success = await handleReturnOrder(reason, selectedRefundMethod);

    if (success) {
      setShowReturnModal(false);
    }
  };

  // Handle Manual Refresh

  const handleRefreshOrder = () => {
    if (actionLoading) return;

    setShowCancelModal(false);

    setShowReturnModal(false);

    clearCancellationError();

    clearReturnError();

    refreshOrder();
  };

  return (
    <main className="min-h-screen bg-[#F5F6F8]">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Loading State */}

        {loading ? (
          <OrderDetailsSkeleton />
        ) : error || !order ? (
          /* Error State */

          <OrderDetailsError
            error={error || "Order details unavailable."}
            onRetry={handleRefreshOrder}
          />
        ) : (
          /* Order Details */

          <>
            <OrderDetailsHeader
              order={order}
              loading={loading || actionLoading}
              onRefresh={handleRefreshOrder}
            />

            {/* Main Content */}

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
              {/* Left Column */}

              <div className="min-w-0 space-y-6">
                {/* Order Items */}

                <OrderDetailsItems items={order.items} />

                {/* Order Tracking */}

                <OrderTracking order={order} />

                {/* Return Status */}

                <OrderReturnStatus order={order} />
              </div>

              {/* Right Column */}

              <div className="min-w-0 space-y-6">
                <OrderDeliveryAddress address={order.deliveryAddress} />

                <OrderPaymentDetails order={order} />

                <OrderPriceSummary pricing={order.pricing} />

                {/* Order Invoice */}

                {canDownloadInvoice && (
                  <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
                    <div
                      aria-hidden="true"
                      className="h-1 w-full"
                      style={{
                        background:
                          "linear-gradient(90deg, #0B1324 0%, #8B1D2C 60%, #C81E3A 100%)",
                      }}
                    />

                    <div className="p-5 sm:p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
                          <FileText size={19} />
                        </div>

                        <div>
                          <h2 className="text-sm font-bold tracking-tight text-neutral-900">
                            Order Invoice
                          </h2>

                          <p className="mt-0.5 text-xs text-neutral-500">
                            Download your invoice in PDF format.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={downloading || actionLoading}
                        onClick={() => handleDownloadInvoice(orderId)}
                        className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/20 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {downloading ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Download size={16} />
                        )}

                        {downloading ? "Downloading..." : "Download Invoice"}
                      </button>
                    </div>
                  </section>
                )}

                {/* Order Actions */}

                <OrderActions
                  order={order}
                  onCancelOrder={handleOpenCancelModal}
                  onReturnOrder={handleOpenReturnModal}
                  cancelling={cancelling}
                  requesting={requesting}
                />
              </div>
            </div>
          </>
        )}

        {/* Cancellation Modal */}

        <CancelOrderModal
          isOpen={
            showCancelModal && !loading && !error && canCancelOrder(order)
          }
          onClose={handleCloseCancelModal}
          onConfirm={handleConfirmCancellation}
          cancelling={cancelling}
          error={cancellationError}
          requiresRefund={requiresCancellationRefund}
          isWalletOrder={isWalletOrder}
          canSelectWalletRefund={canSelectWalletRefund}
        />

        {/* Return Modal */}

        <ReturnOrderModal
          isOpen={showReturnModal && !loading && !error && Boolean(order)}
          onClose={handleCloseReturnModal}
          onConfirm={handleConfirmReturn}
          requesting={requesting}
          error={returnError}
          isWalletOrder={isWalletOrder}
          canSelectWalletRefund={canSelectWalletRefund}
        />
      </div>
    </main>
  );
};

// Order Details Page

const OrderDetails = () => {
  const { orderId } = useParams();

  const context = useOutletContext();

  const userId = context?.user?._id;

  if (!userId || !orderId) {
    return (
      <main className="min-h-screen bg-[#F5F6F8]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <OrderDetailsError
            error="Order or customer information unavailable."
            onRetry={() => window.location.reload()}
          />
        </div>
      </main>
    );
  }

  return (
    <OrderDetailsContent
      key={`${userId}:${orderId}`}
      userId={userId}
      orderId={orderId}
    />
  );
};

export default OrderDetails;
