import { ChevronLeft, ChevronRight } from "lucide-react";

// Generate Visible Page Numbers

const getVisiblePages = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "end-ellipsis", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "start-ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "start-ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "end-ellipsis",
    totalPages,
  ];
};

function Pagination({ pagination, onPageChange }) {
  const { currentPage, totalPages, totalProducts, limit } = pagination;

  if (totalPages <= 1) return null;

  const visiblePages = getVisiblePages(currentPage, totalPages);

  const startProduct = (currentPage - 1) * limit + 1;

  const endProduct = Math.min(currentPage * limit, totalProducts);

  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white px-4 py-5 shadow-xs">
      <nav
        aria-label="Product pagination"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {/* Previous Button */}

        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#8B1D2C] hover:text-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
          Previous
        </button>

        {/* Page Numbers */}

        {visiblePages.map((page) =>
          typeof page === "string" ? (
            <span
              key={page}
              aria-hidden="true"
              className="flex h-10 min-w-8 items-center justify-center text-sm font-semibold text-gray-400"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              className={`h-10 min-w-10 cursor-pointer rounded-lg border px-3 text-sm font-semibold transition ${
                page === currentPage
                  ? "border-[#8B1D2C] bg-[#8B1D2C] text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-[#8B1D2C] hover:text-[#8B1D2C]"
              }`}
            >
              {page}
            </button>
          ),
        )}

        {/* Next Button */}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#8B1D2C] hover:text-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight size={16} />
        </button>
      </nav>

      {/* Pagination Information */}

      <p className="mt-4 text-center text-xs font-medium text-gray-500 sm:text-sm">
        Showing{" "}
        <span className="font-semibold text-gray-800">{startProduct}</span>
        {" – "}
        <span className="font-semibold text-gray-800">
          {endProduct}
        </span> of{" "}
        <span className="font-semibold text-gray-800">{totalProducts}</span>{" "}
        products
      </p>
    </div>
  );
}

export default Pagination;
