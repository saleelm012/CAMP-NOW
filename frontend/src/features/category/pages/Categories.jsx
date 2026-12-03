import { LayoutGrid, AlertCircle, RefreshCw } from "lucide-react";

import useCategories from "../hooks/useCategories";
import CategoryCard from "../components/CategoryCard";

const Categories = () => {
  const { categories, loading, error, refreshCategories } = useCategories();

  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#8B1D2C]">
            Explore Our Store
          </span>

          <h1 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">
            Shop by Category
          </h1>

          <p className="mt-3 text-sm text-gray-500 sm:text-base">
            Discover our football collections and find what you love.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white"
              >
                {/* Image Skeleton */}
                <div className="aspect-video w-full bg-gray-200" />

                {/* Category Details Skeleton */}
                <div className="p-6">
                  {/* Category Name and Arrow */}
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="h-6 w-2/3 rounded bg-gray-200" />

                    <div className="h-5 w-5 shrink-0 rounded bg-gray-200" />
                  </div>

                  {/* Description */}
                  <div className="mb-2 h-4 w-full rounded bg-gray-100" />

                  <div className="mb-5 h-4 w-3/4 rounded bg-gray-100" />

                  {/* Product Count */}
                  <div className="h-6 w-24 rounded-full bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center"
          >
            <AlertCircle size={40} className="mb-4 text-[#8B1D2C]" />

            <h2 className="text-lg font-semibold text-gray-900">
              Unable to load categories
            </h2>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={refreshCategories}
              className="mt-6 flex items-center gap-2 rounded-lg bg-[#8B1D2C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#701724]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && categories.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <LayoutGrid size={40} className="mb-4 text-gray-400" />

            <h2 className="text-lg font-semibold text-gray-900">
              No categories available
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              New collections will be available soon.
            </p>
          </div>
        )}

        {/* Category Listing */}
        {!loading && !error && categories.length > 0 && (
          <>
            <p className="mb-5 text-sm text-gray-500">
              {categories.length}{" "}
              {categories.length === 1 ? "Category" : "Categories"}
            </p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <CategoryCard key={category._id} category={category} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default Categories;
