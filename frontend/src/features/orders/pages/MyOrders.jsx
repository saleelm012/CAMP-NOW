import { useNavigate, useOutletContext } from "react-router-dom";

import { Package, RefreshCw, AlertCircle, ArrowLeft } from "lucide-react";

import useMyOrders from "../hooks/useMyOrders";

import OrderCard from "../components/list/OrderCard";
import OrderFilters from "../components/list/OrderFilters";
import OrderPagination from "../components/list/OrderPagination";
import OrderListSkeleton from "../components/list/OrderListSkeleton";
import OrderEmptyState from "../components/list/OrderEmptyState";

const MyOrdersContent = ({ userId }) => {
  const navigate = useNavigate();

  const {
    orders,
    loading,
    error,

    search,
    status,
    sort,

    pagination,

    handleSearch,
    handleStatusChange,
    handleSortChange,
    handlePageChange,

    clearFilters,
    refreshOrders,
  } = useMyOrders(userId);

  // Check Active Filters

  const hasActiveFilters = Boolean(search || status || sort !== "latest");

  return (
    <main className="min-h-screen bg-[#F5F6F8]">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Page Header Banner */}

        <header className="relative overflow-hidden rounded-3xl border border-neutral-800/80 bg-[#0B1324] p-5 shadow-md shadow-black/10 sm:p-7">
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
            {/* Back To Profile */}

            <div>
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-xs transition-all hover:border-white/30 hover:bg-white/20 hover:text-white"
              >
                <ArrowLeft size={14} />
                Back to Profile
              </button>
            </div>

            {/* Title & Refresh */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#E5A8B0] shadow-xs backdrop-blur-xs">
                  <Package size={24} />
                </div>

                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    My <span className="text-[#E5A8B0]">Orders</span>
                  </h1>

                  <p className="mt-1 text-xs font-medium text-neutral-300 sm:text-sm">
                    View, manage and track your orders.
                  </p>
                </div>
              </div>

              {/* Refresh Orders */}

              <button
                type="button"
                onClick={refreshOrders}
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

        {/* Search, Filter And Sort */}

        <div>
          <OrderFilters
            search={search}
            status={status}
            sort={sort}
            onSearchChange={handleSearch}
            onStatusChange={handleStatusChange}
            onSortChange={handleSortChange}
            onClearFilters={clearFilters}
          />
        </div>

        {/* Order List Content */}

        <section aria-label="Your orders" aria-busy={loading}>
          {loading ? (
            <OrderListSkeleton />
          ) : error ? (
            /* Error State */

            <div
              role="alert"
              className="flex flex-col items-center rounded-2xl border border-red-200/80 bg-white px-6 py-12 text-center shadow-xs"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-600">
                <AlertCircle size={28} />
              </div>

              <h2 className="text-lg font-bold tracking-tight text-neutral-900">
                Unable to Load Orders
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
                {error}
              </p>

              <button
                type="button"
                onClick={refreshOrders}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/20 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98]"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            /* Empty State */

            <OrderEmptyState
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
          ) : (
            /* Orders And Pagination */

            <div className="space-y-5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-700">
                  Order History
                </h2>

                <span className="inline-flex items-center rounded-full border border-[#F8D6DC] bg-[#FDF0F2] px-3 py-1 text-xs font-bold text-[#9E1C32]">
                  {pagination.totalOrders}{" "}
                  {pagination.totalOrders === 1 ? "order" : "orders"}
                </span>
              </div>

              <div className="space-y-4">
                {orders.map((order) => (
                  <OrderCard key={order._id} order={order} />
                ))}
              </div>

              <OrderPagination
                pagination={pagination}
                loading={loading}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

// Customer Account Isolation

const MyOrders = () => {
  const context = useOutletContext();

  const userId = context?.user?._id;

  if (!userId) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center bg-[#F5F6F8]">
        <p className="text-sm font-medium text-neutral-500">
          Customer information unavailable.
        </p>
      </main>
    );
  }

  return <MyOrdersContent key={userId} userId={userId} />;
};

export default MyOrders;
