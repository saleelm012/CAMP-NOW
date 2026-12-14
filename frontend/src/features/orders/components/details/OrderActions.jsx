import { useNavigate } from "react-router-dom";

import {
  Settings,
  PackageX,
  CreditCard,
  XCircle,
  RotateCcw,
} from "lucide-react";

import {
  canCancelOrder,
  canCancelPayment,
  canResumePayment,
  canReturnOrder,
} from "../../utils/orderStatusUtils";

import { RETURN_WINDOW_DAYS } from "../../constants/returnConstants";

const OrderActions = ({
  order,
  onCancelOrder,
  onReturnOrder,
  cancelling = false,
  requesting = false,
}) => {
  const navigate = useNavigate();

  // Determine Available Actions

  const orderCancellationAllowed = canCancelOrder(order);

  const paymentCancellationAllowed =
    order?.paymentProviderMode === "test" && canCancelPayment(order);

  const paymentResumeAllowed =
    order?.paymentProviderMode === "test" && canResumePayment(order);

  const orderReturnAllowed = canReturnOrder(order);

  // Determine Action Loading State

  const actionLoading = cancelling || requesting;

  // Handle Resume Payment

  const handleResumePayment = () => {
    if (actionLoading || !paymentResumeAllowed) return;

    navigate("/checkout");
  };

  // Handle Pending Payment Cancellation

  const handleCancelPayment = () => {
    if (actionLoading || !paymentCancellationAllowed) return;

    navigate("/checkout");
  };

  // Handle Order Cancellation

  const handleCancelOrder = () => {
    if (actionLoading || !canCancelOrder(order)) return;

    onCancelOrder();
  };

  // Handle Order Return

  const handleReturnOrder = () => {
    if (actionLoading || !canReturnOrder(order)) return;

    onReturnOrder?.();
  };

  // Hide Section When No Actions Are Available

  if (
    !order?._id ||
    (!orderCancellationAllowed &&
      !paymentCancellationAllowed &&
      !paymentResumeAllowed &&
      !orderReturnAllowed)
  ) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Section Header */}

      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <Settings size={18} />
        </div>

        <h2 className="text-base font-bold tracking-tight text-neutral-900">
          Order Actions
        </h2>
      </div>

      {/* Available Actions */}

      <div className="space-y-3 p-5">
        {/* Confirmed Order Cancellation */}

        {orderCancellationAllowed && (
          <>
            <p className="text-xs leading-relaxed text-neutral-500 sm:text-sm">
              You can cancel your order before it is shipped.
            </p>

            <button
              type="button"
              onClick={handleCancelOrder}
              disabled={actionLoading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/40 px-4 py-3 text-sm font-bold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PackageX size={17} />
              Cancel Order
            </button>
          </>
        )}

        {/* Pending Payment Information */}

        {paymentCancellationAllowed && (
          <p className="text-xs leading-relaxed text-neutral-500 sm:text-sm">
            Manage your pending Razorpay test payment from the checkout page.
          </p>
        )}

        {/* Resume Payment */}

        {paymentResumeAllowed && (
          <button
            type="button"
            onClick={handleResumePayment}
            disabled={actionLoading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B1324] px-4 py-3 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CreditCard size={17} />
            Resume Payment
          </button>
        )}

        {/* Cancel Pending Payment */}

        {paymentCancellationAllowed && (
          <button
            type="button"
            onClick={handleCancelPayment}
            disabled={actionLoading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/40 px-4 py-3 text-sm font-bold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <XCircle size={17} />
            Cancel Payment
          </button>
        )}

        {/* Request Order Return */}

        {orderReturnAllowed && (
          <>
            <p className="text-xs leading-relaxed text-neutral-500 sm:text-sm">
              You can request a return within {RETURN_WINDOW_DAYS} days of
              delivery.
            </p>

            <button
              type="button"
              onClick={handleReturnOrder}
              disabled={actionLoading || !onReturnOrder}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#F5CBD3] bg-[#FDF0F2] px-4 py-3 text-sm font-bold text-[#8B1D2C] transition-all hover:border-[#8B1D2C] hover:bg-[#8B1D2C] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={17} />
              Request Return
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default OrderActions;
