import {
  CreditCard,
  Banknote,
  Info,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

import {
  getPaymentStatus,
  getPaymentMethodLabel,
  formatCurrency,
} from "../../utils/orderStatusUtils";

const OrderPaymentDetails = ({ order }) => {
  const paymentStatus = getPaymentStatus(order.paymentStatus);

  const isCOD = order.paymentMethod === "COD";

  const isOnlinePayment = order.paymentMethod === "RAZORPAY";

  const isMockPayment = isOnlinePayment && order.paymentProviderMode === "mock";

  const isTestPayment = isOnlinePayment && order.paymentProviderMode === "test";

  const paymentMethod = isTestPayment
    ? "Razorpay Test Payment"
    : isMockPayment
      ? "Mock Online Payment"
      : getPaymentMethodLabel(order.paymentMethod);

  const isCODPending = isCOD && order.paymentStatus === "pending";

  const isRefundPending = order.paymentStatus === "refund_pending";

  const isRefunded = order.paymentStatus === "refunded";

  const isRefundFailed = order.paymentStatus === "refund_failed";

  const PaymentIcon = isCOD ? Banknote : CreditCard;

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Section Header */}

      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <CreditCard size={19} />
        </div>

        <h2 className="text-base font-bold tracking-tight text-neutral-900">
          Payment Details
        </h2>
      </div>

      {/* Payment Information */}

      <div className="space-y-4 p-5">
        {/* Payment Method */}

        <div className="flex items-center gap-3.5 rounded-xl border border-neutral-200/80 bg-[#FBFBFC] p-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700">
            <PaymentIcon size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium text-neutral-500">
              Payment Method
            </p>

            <p className="mt-0.5 text-sm font-bold text-neutral-900">
              {paymentMethod}
            </p>
          </div>
        </div>

        {/* Payment Status */}

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-neutral-500">Payment Status</span>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${paymentStatus.className}`}
          >
            {paymentStatus.label}
          </span>
        </div>

        {/* Order Amount */}

        <div className="flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
          <span className="text-sm font-semibold text-neutral-700">
            Order Amount
          </span>

          <span className="text-lg font-extrabold tracking-tight text-[#8B1D2C]">
            {formatCurrency(order.pricing?.totalAmount)}
          </span>
        </div>

        {/* Refund Amount */}

        {isRefunded && (
          <div className="flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
            <span className="text-sm font-medium text-neutral-600">
              Recorded Refund Amount
            </span>

            <span className="text-lg font-bold text-emerald-600">
              {formatCurrency(order.pricing?.totalAmount)}
            </span>
          </div>
        )}

        {/* COD Information */}

        {isCODPending &&
          order.orderStatus !== "cancelled" &&
          order.orderStatus !== "returned" &&
          order.orderStatus !== "delivered" && (
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/90 p-3.5">
              <Info size={16} className="mt-0.5 shrink-0 text-blue-600" />

              <p className="text-xs leading-relaxed text-blue-800">
                Payment is collected at the time of delivery.
              </p>
            </div>
          )}

        {/* Online Payment Information */}

        {isOnlinePayment && (
          <div className="flex items-start gap-2.5 rounded-xl border border-neutral-200/80 bg-[#FBFBFC] p-3.5">
            <Info size={16} className="mt-0.5 shrink-0 text-neutral-500" />

            <p className="text-xs leading-relaxed text-neutral-600">
              {isTestPayment
                ? "This order uses Razorpay Test Mode. No real money is charged."
                : isMockPayment
                  ? "This order uses a mock online payment. No real money is charged."
                  : "Online payment provider details are unavailable."}
            </p>
          </div>
        )}

        {/* Refund Pending */}

        {isRefundPending && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5">
            <Clock size={17} className="mt-0.5 shrink-0 text-amber-600" />

            <div>
              <p className="text-sm font-bold text-amber-900">Refund Pending</p>

              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                Your refund request is awaiting processing.
              </p>
            </div>
          </div>
        )}

        {/* Refund Completed */}

        {isRefunded && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/90 p-3.5">
            <CheckCircle2
              size={17}
              className="mt-0.5 shrink-0 text-emerald-600"
            />

            <div>
              <p className="text-sm font-bold text-emerald-900">
                Refund Completed
              </p>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                {isTestPayment
                  ? "Your test refund has been simulated successfully. No actual money was transferred."
                  : isMockPayment
                    ? "Your mock refund has been simulated successfully."
                    : isCOD
                      ? "Your manual refund has been recorded successfully."
                      : "Your refund is marked as completed in the store records."}
              </p>
            </div>
          </div>
        )}

        {/* Refund Failed */}

        {isRefundFailed && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/90 p-3.5">
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-600" />

            <div>
              <p className="text-sm font-bold text-red-900">Refund Failed</p>

              <p className="mt-1 text-xs leading-relaxed text-red-700">
                Your refund could not be processed. Please contact customer
                support.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default OrderPaymentDetails;
