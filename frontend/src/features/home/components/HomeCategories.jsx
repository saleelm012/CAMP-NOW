import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  LayoutGrid,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import useCategories from "../../category/hooks/useCategories";
import CategoryCard from "../../category/components/CategoryCard";

const HomeCategories = () => {
  const navigate = useNavigate();

  const {
    categories,
    loading,
    error,
    refreshCategories,
  } = useCategories();

  const visibleCategories = categories.slice(0, 4);

  return (
    <section className="space-y-6">
      {/* Section Header */}

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gray-200/80 pb-5">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#8B1D2C]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#8B1D2C]">
            Explore Our Collections
          </span>

          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Shop by <span className="text-[#8B1D2C]">Category</span>
          </h2>

          <p className="mt-1.5 text-sm text-gray-500">
            Find everything you need for the beautiful game.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/categories")}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-800 shadow-2xs transition-all hover:border-[#8B1D2C]/40 hover:bg-[#8B1D2C]/5 hover:text-[#8B1D2C]"
        >
          <span>View All Categories</span>
          <ArrowRight size={15} />
        </button>
      </div>

      {/* Loading State */}

      {loading && (
        <div
          role="status"
          aria-label="Loading categories"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-2xs"
            >
              <div className="aspect-video w-full bg-gray-200" />

              <div className="space-y-4 p-5 sm:p-6">
                <div className="h-6 w-2/3 rounded bg-gray-200" />

                <div className="h-4 w-full rounded bg-gray-100" />

                <div className="h-4 w-3/4 rounded bg-gray-100" />

                <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                  <div className="h-6 w-24 rounded-full bg-gray-200" />

                  <div className="h-4 w-16 rounded bg-gray-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}

      {!loading && error && (
        <div
          role="alert"
          className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-xs"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#8B1D2C]">
            <AlertCircle size={26} />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            Unable to load categories
          </h3>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshCategories}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#701724]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}

      {!loading && !error && categories.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-xs">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
            <LayoutGrid size={26} />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            No categories available
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            New collections will be available soon.
          </p>
        </div>
      )}

      {/* Category Listing */}

      {!loading && !error && visibleCategories.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCategories.map((category) => (
            <CategoryCard
              key={category._id}
              category={category}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default HomeCategories;
