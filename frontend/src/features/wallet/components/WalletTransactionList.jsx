import {
  History,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import WalletTransactionItem from "./WalletTransactionItem";

// Wallet Transaction List

const WalletTransactionList = ({
  transactions = [],
  loading = false,
  error = "",
  pagination,
  onPageChange,
  onRetry,
}) => {
  const currentPage = pagination?.currentPage ?? 1;

  const totalPages = pagination?.totalPages ?? 0;

  // Generate Visible Page Numbers

  const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));

  const endPage = Math.min(totalPages, startPage + 4);

  const visiblePages = Array.from(
    {
      length: Math.max(0, endPage - startPage + 1),
    },
    (_, index) => startPage + index,
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      <div
        aria-hidden="true"
        className="h-1 w-full"
        style={{
          background:
            "linear-gradient(90deg, #0B1324 0%, #8B1D2C 60%, #C81E3A 100%)",
        }}
      />

      {/* Transaction Header */}

      <div className="flex items-center gap-3 border-b border-neutral-100 bg-neutral-50/60 px-4 py-5 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <History size={18} />
        </div>

        <div>
          <h2 className="text-base font-bold tracking-tight text-neutral-900 sm:text-lg">
            Transaction History
          </h2>

          <p className="mt-0.5 text-xs font-medium text-neutral-500">
            View your wallet activity
          </p>
        </div>
      </div>

      {/* Loading State */}

      {loading ? (
        <div
          role="status"
          aria-label="Loading wallet transactions"
          className="divide-y divide-neutral-100"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="flex animate-pulse items-center gap-4 px-4 py-5 sm:px-6"
            >
              <div className="h-12 w-12 shrink-0 rounded-xl bg-neutral-200/80" />

              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-36 max-w-full rounded-md bg-neutral-200/80" />

                <div className="h-3 w-24 max-w-full rounded-md bg-neutral-200/80" />
              </div>

              <div className="h-5 w-20 rounded-md bg-neutral-200/80" />
            </div>
          ))}
        </div>
      ) : error ? (
        /* Error State */

        <div
          role="alert"
          className="flex flex-col items-center px-6 py-14 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-600">
            <AlertCircle size={26} />
          </div>

          <h3 className="mt-4 text-base font-bold tracking-tight text-neutral-900">
            Unable to load transactions
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
            {error}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/20 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98]"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          )}
        </div>
      ) : transactions.length === 0 ? (
        /* Empty State */

        <div className="flex flex-col items-center px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32] shadow-xs">
            <History size={29} />
          </div>

          <h3 className="mt-4 text-base font-bold tracking-tight text-neutral-900">
            No transactions found
          </h3>

          <p className="mt-2 max-w-xs text-sm leading-relaxed text-neutral-500">
            Your wallet transactions will appear here when available.
          </p>
        </div>
      ) : (
        /* Transaction List */

        <div className="divide-y divide-neutral-100">
          {transactions.map((transaction) => (
            <WalletTransactionItem
              key={transaction._id}
              transaction={transaction}
            />
          ))}
        </div>
      )}

      {/* Pagination */}

      {!loading && !error && transactions.length > 0 && totalPages > 1 && (
        <nav
          aria-label="Wallet transaction pagination"
          className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 bg-neutral-50/50 px-4 py-4 sm:px-6"
        >
          <p className="text-xs font-semibold text-neutral-500">
            Page {currentPage} of {totalPages}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Previous Page */}

            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage <= 1}
              onClick={() => onPageChange?.(currentPage - 1)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-[#8B1D2C]/40 hover:bg-[#FDF0F2] hover:text-[#9E1C32] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            {/* Page Numbers */}

            {visiblePages.map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                aria-label={`Page ${pageNumber}`}
                aria-current={currentPage === pageNumber ? "page" : undefined}
                onClick={() => onPageChange?.(pageNumber)}
                className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl border px-2.5 text-xs font-bold transition-all ${
                  currentPage === pageNumber
                    ? "border-[#8B1D2C] bg-[#8B1D2C] text-white shadow-xs shadow-[#8B1D2C]/25"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-[#8B1D2C]/40 hover:bg-[#FDF0F2] hover:text-[#9E1C32]"
                }`}
              >
                {pageNumber}
              </button>
            ))}

            {/* Next Page */}

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange?.(currentPage + 1)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-[#8B1D2C]/40 hover:bg-[#FDF0F2] hover:text-[#9E1C32] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </nav>
      )}
    </section>
  );
};

export default WalletTransactionList;
