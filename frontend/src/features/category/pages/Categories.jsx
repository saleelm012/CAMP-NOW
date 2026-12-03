import { LayoutGrid, AlertCircle, RefreshCw } from "lucide-react";

import useCategories from "../hooks/useCategories";
import CategoryCard from "../components/CategoryCard";

const Categories = () => {
  const { categories, loading, error, refreshCategories } = useCategories();

  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-[1920px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Page Header Banner */}
        <div className="relative mb-8 overflow-hidden rounded-2xl border border-neutral-800/80 bg-[#0B1324] p-6 shadow-md shadow-black/10 sm:p-8">
          {/* Complementary Stadium-to-Crimson Gradient Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, #0B1324 0%, #0E101C 48%, #340C18 78%, #7E1326 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#C81E3A]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-72 opacity-25"
            style={{
              backgroundImage:
                "repeating-linear-gradient(125deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 14px, transparent 14px, transparent 32px)",
            }}
          />

          <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C81E3A]/40 bg-[#C81E3A]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#F4B4BF]">
                Explore Our Store
              </span>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                Shop by <span className="text-[#E5A8B0]">Category</span>
              </h1>

              <p className="mt-2 text-sm text-neutral-300/85 sm:text-base">
                Browse curated football kits, match boots, training gear, and official accessories.
              </p>
            </div>

            {!loading && !error && categories.length > 0 && (
              <div className="self-start rounded-xl border border-white/15 bg-black/35 px-4 py-2.5 backdrop-blur-xs sm:self-auto">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Collections
                </p>
                <p className="text-lg font-extrabold text-white">
                  {categories.length}{" "}
                  <span className="text-sm font-semibold text-neutral-300">
                    {categories.length === 1 ? "Category" : "Categories"}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xs"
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
                  <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                    <div className="h-6 w-24 rounded-full bg-gray-200" />
                    <div className="h-4 w-20 rounded bg-gray-200" />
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
            className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-xs"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#8B1D2C]">
              <AlertCircle size={32} />
            </div>

            <h2 className="text-lg font-bold text-gray-900">
              Unable to load categories
            </h2>

            <p className="mt-2 max-w-md text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={refreshCategories}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#701724]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && categories.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-xs">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
              <LayoutGrid size={30} />
            </div>

            <h2 className="text-lg font-bold text-gray-900">
              No categories available
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              New collections will be available soon.
            </p>
          </div>
        )}

        {/* Category Listing */}
        {!loading && !error && categories.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Categories;
