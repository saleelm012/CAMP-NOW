import { Search, X, SlidersHorizontal } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "returned", label: "Returned" },
];

const OrderFilters = ({
  search,
  status,
  sort,
  onSearchChange,
  onStatusChange,
  onSortChange,
  onClearFilters,
}) => {
  const hasActiveFilters = Boolean(search || status || sort !== "latest");

  return (
    <section className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
            <SlidersHorizontal size={15} />
          </div>

          <h2 className="text-sm font-bold tracking-tight text-neutral-900">
            Filter Orders
          </h2>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="cursor-pointer rounded-lg border border-[#F8D6DC] bg-[#FDF0F2] px-3 py-1.5 text-xs font-semibold text-[#9E1C32] transition-colors hover:bg-[#FCE2E7]"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_190px_160px]">
        {/* Search */}

        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by Order ID..."
            aria-label="Search by Order ID"
            maxLength={64}
            className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/70 pl-10 pr-10 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-[#8B1D2C] focus:bg-white focus:ring-2 focus:ring-[#8B1D2C]/10 [&::-webkit-search-cancel-button]:appearance-none"
          />

          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-200/60 hover:text-neutral-700"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Order Status Filter */}

        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          aria-label="Filter by order status"
          className="h-11 w-full cursor-pointer rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 text-sm font-medium text-neutral-700 outline-none transition-all focus:border-[#8B1D2C] focus:bg-white focus:ring-2 focus:ring-[#8B1D2C]/10"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Sorting */}

        <select
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          aria-label="Sort orders"
          className="h-11 w-full cursor-pointer rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 text-sm font-medium text-neutral-700 outline-none transition-all focus:border-[#8B1D2C] focus:bg-white focus:ring-2 focus:ring-[#8B1D2C]/10"
        >
          <option value="latest">Latest First</option>

          <option value="oldest">Oldest First</option>
        </select>
      </div>
    </section>
  );
};

export default OrderFilters;
