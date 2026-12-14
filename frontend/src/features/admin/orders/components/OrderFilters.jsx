import { Search, X, RotateCcw } from "lucide-react";

import {
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  RETURN_STATUS_OPTIONS,
  ORDER_SORT_OPTIONS,
} from "../constants/orderConstants.js";

const FilterSelect = ({ label, value, options, onChange }) => {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
        {label}
      </label>

      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full cursor-pointer rounded-xl border border-neutral-800 bg-neutral-950/70 px-3.5 text-sm font-medium text-neutral-200 outline-none transition-colors focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C]"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-neutral-900 text-neutral-100"
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const OrderFilters = ({
  filters,
  updateFilter,
  clearSearch,
  resetFilters,
  hasActiveFilters,
}) => {
  return (
    <div className="space-y-5 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-5 shadow-sm sm:p-6">
      {/* Search Section */}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
          />

          <input
            type="text"
            aria-label="Search orders"
            maxLength={100}
            value={filters.search}
            onChange={(event) => updateFilter("search", event.target.value)}
            placeholder="Search by order ID, customer, email or phone..."
            className="h-11 w-full rounded-xl border border-neutral-800 bg-neutral-950/70 pl-11 pr-11 text-sm text-neutral-100 placeholder:text-neutral-500 outline-none transition-colors focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C]"
          />

          {filters.search && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasActiveFilters}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950/70 px-4 text-sm font-semibold text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={15} />
          Reset Filters
        </button>
      </div>

      {/* Filter Section */}

      <div className="grid grid-cols-1 gap-4 border-t border-neutral-800/80 pt-5 sm:grid-cols-2 xl:grid-cols-5">
        <FilterSelect
          label="Order Status"
          value={filters.orderStatus}
          options={ORDER_STATUS_OPTIONS}
          onChange={(value) => updateFilter("orderStatus", value)}
        />

        <FilterSelect
          label="Payment Status"
          value={filters.paymentStatus}
          options={PAYMENT_STATUS_OPTIONS}
          onChange={(value) => updateFilter("paymentStatus", value)}
        />

        <FilterSelect
          label="Payment Method"
          value={filters.paymentMethod}
          options={PAYMENT_METHOD_OPTIONS}
          onChange={(value) => updateFilter("paymentMethod", value)}
        />

        <FilterSelect
          label="Return Status"
          value={filters.returnStatus}
          options={RETURN_STATUS_OPTIONS}
          onChange={(value) => updateFilter("returnStatus", value)}
        />

        <FilterSelect
          label="Sort By"
          value={filters.sort}
          options={ORDER_SORT_OPTIONS}
          onChange={(value) => updateFilter("sort", value)}
        />
      </div>
    </div>
  );
};

export default OrderFilters;
