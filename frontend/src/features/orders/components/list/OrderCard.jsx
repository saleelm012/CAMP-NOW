import { useNavigate } from "react-router-dom";

import { Package, ArrowRight, CreditCard, CalendarDays } from "lucide-react";

import {
  getOrderStatus,
  getPaymentStatus,
  getPaymentMethodLabel,
  formatCurrency,
  formatOrderDate,
  isPendingOnlinePayment,
  canResumePayment,
} from "../../utils/orderStatusUtils";

const OrderCard = ({ order }) => {
  const navigate = useNavigate();

  const orderStatus = getOrderStatus(order.orderStatus);

  const paymentStatus = getPaymentStatus(order.paymentStatus);

  const items = order.items || [];

  const visibleItems = items.slice(0, 2);

  const remainingItems = Math.max(items.length - 2, 0);

  const pendingPayment = isPendingOnlinePayment(order);

  const resumePaymentAllowed = canResumePayment(order);

  // Navigate To Order Details

  const handleViewDetails = () => {
    navigate(`/orders/${order._id}`);
  };

  // Manage Pending Payment

  const handleResumePayment = () => {
    if (!canResumePayment(order)) return;

    navigate(`/orders/${order._id}`);
  };

  return (
    <article className="group overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs transition-all duration-200 hover:border-neutral-300/90 hover:shadow-md hover:shadow-black/5">
      <div
        aria-hidden="true"
        className="h-1 w-full"
        style={{
          background:
            "linear-gradient(90deg, #0B1324 0%, #8B1D2C 60%, #C81E3A 100%)",
        }}
      />

      {/* Order Header */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-5 py-4 sm:px-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Order ID
          </p>

          <h3 className="mt-1 text-sm font-bold tracking-tight text-neutral-900">
            #{order.orderId}
          </h3>

          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-500">
            <CalendarDays size={13} className="text-[#9E1C32]" />

            <span>Placed on {formatOrderDate(order.createdAt)}</span>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${orderStatus.className}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {orderStatus.label}
        </span>
      </div>

      {/* Ordered Products */}

      <div className="divide-y divide-neutral-100 px-5 sm:px-6">
        {visibleItems.map((item) => (
          <div key={item._id} className="flex items-center gap-4 py-4">
            {/* Product Image */}

            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-50 p-1.5">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <Package size={28} className="text-neutral-400" />
              )}
            </div>

            {/* Product Information */}

            <div className="min-w-0 flex-1">
              <h4 className="truncate text-sm font-bold text-neutral-900">
                {item.name}
              </h4>

              <p className="mt-1 text-xs font-medium text-neutral-500">
                {item.color} · {item.size}
              </p>

              <p className="mt-1 text-xs text-neutral-500">
                Quantity: {item.quantity}
              </p>

              <p className="mt-2 text-sm font-bold text-neutral-900">
                {formatCurrency(item.itemTotal)}
              </p>
            </div>
          </div>
        ))}

        {remainingItems > 0 && (
          <p className="py-3 text-xs font-semibold text-[#9E1C32]">
            + {remainingItems} more {remainingItems === 1 ? "item" : "items"}
          </p>
        )}
      </div>

      {/* Pending Payment Information */}

      {pendingPayment && (
        <div className="mx-5 mb-4 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 sm:mx-6">
          <p className="text-sm font-bold text-amber-900">
            {resumePaymentAllowed
              ? "Payment Pending"
              : "Payment Status Requires Attention"}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-amber-800">
            Open order details to check the latest payment status and available
            payment actions.
          </p>
        </div>
      )}

      {/* Payment And Order Total */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 bg-neutral-50/40 px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
            <CreditCard size={14} className="text-neutral-400" />

            <span>{getPaymentMethodLabel(order.paymentMethod)}</span>
          </div>

          <span
            className={`mt-2 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${paymentStatus.className}`}
          >
            {paymentStatus.label}
          </span>
        </div>

        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
            Total Amount
          </p>

          <p className="mt-1 text-lg font-extrabold tracking-tight text-neutral-900">
            {formatCurrency(order.pricing?.totalAmount)}
          </p>
        </div>
      </div>

      {/* Order Actions */}

      <div className="flex flex-wrap justify-end gap-2.5 border-t border-neutral-100/80 bg-white px-5 py-4 sm:px-6">
        {resumePaymentAllowed && (
          <button
            type="button"
            onClick={handleResumePayment}
            className="cursor-pointer rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-amber-700 active:scale-[0.98]"
          >
            Manage Payment
          </button>
        )}

        <button
          type="button"
          onClick={handleViewDetails}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/20 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98]"
        >
          View Details
          <ArrowRight size={15} />
        </button>
      </div>
    </article>
  );
};

export default OrderCard;
