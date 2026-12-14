import { ChevronLeft, ChevronRight } from "lucide-react";

const getVisiblePages = (currentPage, totalPages) => {
  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  return [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
};

const OrderPagination = ({ pagination, onPageChange, loading = false }) => {
  const { currentPage, totalPages, totalOrders, limit } = pagination;

  if (!totalOrders) return null;

  const start = (currentPage - 1) * limit + 1;

  const end = Math.min(currentPage * limit, totalOrders);

  const pages = getVisiblePages(currentPage, totalPages);

  const buttonClass =
    "flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl border border-neutral-800 bg-neutral-950/70 px-2.5 text-sm font-semibold transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 px-5 py-4 shadow-sm">
      <p className="text-xs font-medium text-neutral-400 sm:text-sm">
        Showing{" "}
        <span className="font-semibold text-white">
          {start}–{end}
        </span>{" "}
        of <span className="font-semibold text-white">{totalOrders}</span>{" "}
        orders
      </p>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous page"
            disabled={loading || currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            className={`${buttonClass} text-neutral-300`}
          >
            <ChevronLeft size={17} />
          </button>

          {pages.map((page, index) => (
            <div key={page} className="flex items-center gap-1.5">
              {index > 0 && page - pages[index - 1] > 1 && (
                <span className="px-1 text-neutral-500">...</span>
              )}

              <button
                type="button"
                disabled={loading}
                aria-current={currentPage === page ? "page" : undefined}
                onClick={() => onPageChange(page)}
                className={`${buttonClass} ${
                  currentPage === page
                    ? "!border-[#8B1D2C] !bg-[#8B1D2C] text-white shadow-sm shadow-[#8B1D2C]/30"
                    : "text-neutral-300"
                }`}
              >
                {page}
              </button>
            </div>
          ))}

          <button
            type="button"
            aria-label="Next page"
            disabled={loading || currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className={`${buttonClass} text-neutral-300`}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
};

export default OrderPagination;
