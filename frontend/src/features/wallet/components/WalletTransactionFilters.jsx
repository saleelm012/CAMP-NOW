import { ListFilter, Layers, ArrowDownLeft, ArrowUpRight } from "lucide-react";

// Transaction Filter Options

const FILTER_OPTIONS = [
  {
    label: "All Transactions",
    value: "",
    icon: Layers,
  },
  {
    label: "Credit",
    value: "credit",
    icon: ArrowDownLeft,
  },
  {
    label: "Debit",
    value: "debit",
    icon: ArrowUpRight,
  },
];

// Wallet Transaction Filters

const WalletTransactionFilters = ({
  type = "",
  onTypeChange,
  disabled = false,
}) => {
  return (
    <section className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
      {/* Filter Header */}

      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <ListFilter size={15} />
        </div>

        <h2 className="text-sm font-bold tracking-tight text-neutral-900">
          Filter Transactions
        </h2>
      </div>

      {/* Filter Options */}

      <div
        role="group"
        aria-label="Filter wallet transactions"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-neutral-200/60 bg-neutral-100/90 p-1.5"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = type === option.value;

          const Icon = option.icon;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              disabled={disabled || !onTypeChange}
              onClick={() => {
                if (!isActive) {
                  onTypeChange?.(option.value);
                }
              }}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-xs font-bold transition-all sm:px-4 sm:text-sm ${
                isActive
                  ? "bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] text-white shadow-sm shadow-[#8B1D2C]/25"
                  : "text-neutral-600 hover:bg-white hover:text-[#0B1324] hover:shadow-2xs"
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <Icon size={16} className="shrink-0" />

              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default WalletTransactionFilters;
