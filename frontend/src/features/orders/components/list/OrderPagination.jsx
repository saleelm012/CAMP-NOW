import { ChevronLeft, ChevronRight } from "lucide-react";

const OrderPagination = ({ pagination, loading, onPageChange }) => {
  const { currentPage, totalPages, totalOrders, limit } = pagination;

  // Calculate Visible Order Range

  const startOrder = totalOrders === 0 ? 0 : (currentPage - 1) * limit + 1;

  const endOrder = Math.min(currentPage * limit, totalOrders);

  // Generate Visible Page Numbers

  const getVisiblePages = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }

    if (currentPage >= totalPages - 3) {
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  const visiblePages = getVisiblePages();

  if (totalOrders === 0) return null;

  return (
    <nav
      aria-label="Order pagination"
      className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-white px-5 py-4 shadow-xs sm:flex-row"
    >
      {/* Order Count */}

      <p className="text-sm text-neutral-500">
        Showing{" "}
        <span className="font-bold text-neutral-900">
          {startOrder}–{endOrder}
        </span>{" "}
        of <span className="font-bold text-neutral-900">{totalOrders}</span>{" "}
        orders
      </p>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {/* Previous Page */}

          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={loading || currentPage <= 1}
            aria-label="Previous page"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-[#8B1D2C]/40 hover:bg-[#FDF0F2] hover:text-[#9E1C32] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Page Numbers */}

          {visiblePages.map((page, index) => {
            if (page === "...") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="flex h-9 w-7 items-center justify-center text-sm font-medium text-neutral-400"
                >
                  ...
                </span>
              );
            }

            const isActive = page === currentPage;

            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                disabled={loading || isActive}
                aria-label={`Page ${page}`}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl border px-2.5 text-sm font-bold transition-all disabled:cursor-default ${
                  isActive
                    ? "border-[#8B1D2C] bg-[#8B1D2C] text-white shadow-xs shadow-[#8B1D2C]/25"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-[#8B1D2C]/40 hover:bg-[#FDF0F2] hover:text-[#9E1C32] disabled:opacity-50"
                }`}
              >
                {page}
              </button>
            );
          })}

          {/* Next Page */}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={loading || currentPage >= totalPages}
            aria-label="Next page"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-[#8B1D2C]/40 hover:bg-[#FDF0F2] hover:text-[#9E1C32] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </nav>
  );
};

export default OrderPagination;
