import { useNavigate } from "react-router-dom";

import { ArrowLeft, CalendarDays, RefreshCw } from "lucide-react";

import { getOrderStatus, formatOrderDate } from "../../utils/orderStatusUtils";

const OrderDetailsHeader = ({ order, loading = false, onRefresh }) => {
  const navigate = useNavigate();

  const orderStatus = getOrderStatus(order.orderStatus);

  return (
    <header className="relative overflow-hidden rounded-3xl border border-neutral-800/80 bg-[#0B1324] p-5 shadow-md shadow-black/10 sm:p-7">
      {/* Stadium-to-Crimson Backdrop */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(108deg, #0B1324 0%, #0E1220 48%, #340C18 78%, #7E1326 100%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#C81E3A]/25 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(125deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 14px, transparent 14px, transparent 32px)",
        }}
      />

      <div className="relative z-10 space-y-5">
        {/* Top Navigation & Status Row */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/my-orders")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-xs transition-all hover:border-white/30 hover:bg-white/20 hover:text-white"
          >
            <ArrowLeft size={14} />
            Back to My Orders
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${orderStatus.className}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {orderStatus.label}
          </span>
        </div>

        {/* Title & Refresh Row */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Order <span className="text-[#E5A8B0]">Details</span>
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-lg border border-white/15 bg-black/35 px-2.5 py-1 text-xs font-bold tracking-wide text-white backdrop-blur-xs">
                #{order.orderId}
              </span>

              <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-300 sm:text-sm">
                <CalendarDays size={14} className="text-[#E5A8B0]" />
                <span>Placed on {formatOrderDate(order.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Refresh Button */}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:border-white/30 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto sm:text-sm"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin text-[#E5A8B0]" : ""}
            />
            Refresh
          </button>
        </div>
      </div>
    </header>
  );
};

export default OrderDetailsHeader;
