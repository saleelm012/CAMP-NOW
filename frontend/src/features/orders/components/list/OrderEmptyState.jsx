import { useNavigate } from "react-router-dom";

import { Package, SearchX, ArrowRight } from "lucide-react";

const OrderEmptyState = ({ hasActiveFilters, onClearFilters }) => {
  const navigate = useNavigate();

  const EmptyIcon = hasActiveFilters ? SearchX : Package;

  const handleAction = () => {
    if (hasActiveFilters) {
      onClearFilters();

      return;
    }

    navigate("/shop");
  };

  return (
    <section className="flex flex-col items-center rounded-2xl border border-neutral-200/80 bg-white px-6 py-16 text-center shadow-xs">
      {/* Empty State Icon */}

      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32] shadow-xs">
        <EmptyIcon size={36} strokeWidth={1.6} />
      </div>

      {/* Title */}

      <h2 className="text-xl font-bold tracking-tight text-neutral-900">
        {hasActiveFilters ? "No Matching Orders" : "No Orders Yet"}
      </h2>

      {/* Description */}

      <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-neutral-500">
        {hasActiveFilters
          ? "We couldn't find any orders matching your search or filters."
          : "You haven't placed any orders yet. Explore our collection and find your favourite football products."}
      </p>

      {/* Action Button */}

      <button
        type="button"
        onClick={handleAction}
        className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/20 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98]"
      >
        {hasActiveFilters ? "Clear Filters" : "Start Shopping"}

        {!hasActiveFilters && <ArrowRight size={16} />}
      </button>
    </section>
  );
};

export default OrderEmptyState;
