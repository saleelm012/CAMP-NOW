import { useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import useAdminOrders from "../hooks/useAdminOrders.js";

import OrderFilters from "../components/OrderFilters.jsx";
import OrderTable from "../components/OrderTable.jsx";
import OrderPagination from "../components/OrderPagination.jsx";

import {
  formatOrderAmount,
} from "../utils/orderFormatters.js";

const OrdersSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-800/90 bg-neutral-900/90 shadow-sm">
      <div className="border-b border-neutral-800/90 bg-neutral-950/60 p-5">
        <div className="h-4 w-40 animate-pulse rounded bg-neutral-800" />
      </div>

      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-6 border-b border-neutral-800/60 p-5 last:border-b-0"
        >
          {Array.from({ length: 6 }).map((_, column) => (
            <div
              key={column}
              className="h-5 flex-1 animate-pulse rounded bg-neutral-800/70"
            />
          ))}
        </div>
      ))}
    </div>
  );
};

const AdminOrders = () => {
  const navigate = useNavigate();

  const {
    orders,
    loading,
    error,

    filters,
    updateFilter,
    clearSearch,
    resetFilters,
    hasActiveFilters,

    pagination,
    changePage,
    refreshOrders,
  } = useAdminOrders();

  // Navigate to Order Details

  const handleViewOrder = (orderId) => {
    navigate(`/admin/orders/${orderId}`);
  };

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      {/* Page Header Banner */}

      <div className="relative overflow-hidden rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-6 shadow-xl sm:p-8">
        <div className="pointer-events-none absolute right-0 top-0 -mr-10 -mt-10 h-72 w-72 rounded-full bg-[#8B1D2C]/15 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#8B1D2C]/30 bg-[#8B1D2C]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#E5A8B0]">
              <ShoppingBag size={14} />
              <span>Order Management</span>
            </div>

            <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Order <span className="text-[#8B1D2C]">Management</span>
            </h1>

            <p className="text-sm leading-relaxed text-neutral-400 sm:text-base">
              Manage, track and update customer orders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-neutral-800/90 bg-neutral-950/70 px-4 py-3 shadow-inner">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8B1D2C]/30 bg-[#8B1D2C]/20 text-[#E5A8B0]">
                <ShoppingBag size={20} />
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Total Orders
                </p>

                <p className="text-lg font-extrabold text-white">
                  {pagination.totalOrders}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={refreshOrders}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950/80 px-4 py-3 text-sm font-semibold text-neutral-200 transition-colors hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin text-[#E5A8B0]" : ""}
              />

              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}

      <OrderFilters
        filters={filters}
        updateFilter={updateFilter}
        clearSearch={clearSearch}
        resetFilters={resetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Orders Count */}

      {!loading && !error && (
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center rounded-lg border border-neutral-800/80 bg-neutral-900/90 px-3.5 py-1.5 text-xs font-semibold text-neutral-300">
            {pagination.totalOrders}{" "}
            {pagination.totalOrders === 1 ? "Order" : "Orders"} Found
          </h2>
        </div>
      )}

      {/* Loading State */}

      {loading && <OrdersSkeleton />}

      {/* Error State */}

      {!loading && error && (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-red-900/40 bg-neutral-900/90 p-10 text-center sm:p-14">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-800/60 bg-red-950/60 text-red-400 shadow-inner">
            <AlertCircle size={24} />
          </div>

          <h3 className="text-lg font-bold text-white">
            Unable to load orders
          </h3>

          <p className="mt-2 max-w-md text-sm text-red-400">{error}</p>

          <button
            type="button"
            onClick={refreshOrders}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#8B1D2C]/25 transition-all hover:bg-[#A32335]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Orders Table */}

      {!loading && !error && (
        <>
          <OrderTable
            orders={orders}
            onViewOrder={handleViewOrder}
            formatOrderAmount={formatOrderAmount}
          />

          <OrderPagination
            pagination={pagination}
            onPageChange={changePage}
            loading={loading}
          />
        </>
      )}
    </div>
  );
};

export default AdminOrders;