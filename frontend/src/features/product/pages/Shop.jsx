import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Package,
  PackageSearch,
  AlertCircle,
  RefreshCw,
  SlidersHorizontal,
  CheckCircle2,
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import ProductSkeleton from "../components/ProductSkeleton";
import ProductFilters from "../components/ProductFilters";
import ProductSort from "../components/ProductSort";
import ProductSearch from "../components/ProductSearch";

import useProducts from "../hooks/useProducts";
import useDebounce from "../hooks/useDebounce";
import useInfiniteScroll from "../hooks/useInfiniteScroll";

import useCategories from "../../category/hooks/useCategories";

const DEFAULT_PRICE_RANGE = {
  id: "all",
  minPrice: null,
  maxPrice: null,
};

function Shop() {
  // URL Category Parameter

  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";

  // Search, Sorting and Filter States

  const [search, setSearch] = useState("");

  const [sort, setSort] = useState("latest");

  const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE);

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Debounced Search

  const debouncedSearch = useDebounce(search, 500);

  // Fetch Categories

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    refreshCategories,
  } = useCategories();

  // Fetch Products

  const {
    products,
    loading,
    loadingMore,
    error,
    pagination,
    hasMore,
    loadMore,
    retry,
  } = useProducts({
    search: debouncedSearch,
    category: selectedCategory,
    minPrice: priceRange.minPrice,
    maxPrice: priceRange.maxPrice,
    sort,
  });

  // Infinite Scroll

  const sentinelRef = useInfiniteScroll({
    hasMore,
    loading,
    loadingMore,
    error,
    loadMore,
  });

  // Category Change

  const handleCategoryChange = (categoryId) => {
    const params = new URLSearchParams(searchParams);

    if (categoryId) {
      params.set("category", categoryId);
    } else {
      params.delete("category");
    }

    setSearchParams(params, { replace: true });
  };

  // Price Range Change

  const handlePriceRangeChange = (range) => {
    setPriceRange(range);
  };

  // Clear Filters

  const handleClearFilters = () => {
    handleCategoryChange("");

    setPriceRange(DEFAULT_PRICE_RANGE);
  };

  // Reset Everything

  const handleResetAll = () => {
    setSearch("");

    setSort("latest");

    handleClearFilters();
  };

  // Selected Category Details

  const currentCategory = categories.find(
    (category) => category._id === selectedCategory,
  );

  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-[1920px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Storefront Page Header & Search Strip */}

        <div className="relative mb-6 overflow-hidden rounded-2xl border border-neutral-800/80 bg-[#0B1324] p-5 shadow-md shadow-black/10 sm:p-7">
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

          <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center rounded-full border border-[#C81E3A]/40 bg-[#C81E3A]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#F4B4BF]">
                Explore Our Store
              </span>

              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {currentCategory?.name || "Shop Products"}
              </h1>

              <p className="mt-1.5 text-sm text-neutral-300/85">
                Discover authentic football jerseys, matchday boots, accessories, and training kits.
              </p>
            </div>

            {/* Search Bar */}

            <div className="w-full lg:max-w-xl">
              <ProductSearch search={search} onSearchChange={setSearch} />
            </div>
          </div>
        </div>

        {/* Mobile Filter Button */}

        <button
          type="button"
          onClick={() => setShowMobileFilters((previous) => !previous)}
          aria-expanded={showMobileFilters}
          aria-controls="shop-filters"
          className="mb-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 shadow-2xs transition hover:border-[#8B1D2C]/40 hover:text-[#8B1D2C] lg:hidden"
        >
          <SlidersHorizontal size={17} />

          {showMobileFilters ? "Hide Filters" : "Show Filters"}
        </button>

        {/* Main Shop Layout */}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Filter Sidebar */}

          <div
            id="shop-filters"
            className={`${
              showMobileFilters ? "block" : "hidden"
            } lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:rounded-2xl lg:[&::-webkit-scrollbar]:hidden lg:[scrollbar-width:none]`}
          >
            {categoriesLoading ? (
              <div className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm text-gray-500 shadow-2xs">
                Loading categories...
              </div>
            ) : categoriesError ? (
              <div className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
                <p className="text-sm text-red-600">
                  Failed to load categories.
                </p>

                <button
                  type="button"
                  onClick={refreshCategories}
                  className="mt-2 cursor-pointer text-sm font-semibold text-[#8B1D2C] hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : null}

            <ProductFilters
              categories={categories}
              selectedCategory={selectedCategory}
              selectedPriceRange={priceRange.id}
              onCategoryChange={handleCategoryChange}
              onPriceRangeChange={handlePriceRangeChange}
              onClearFilters={handleClearFilters}
            />
          </div>

          {/* Product Section */}

          <section className="min-w-0">
            {/* Product Count and Sorting Toolbar */}

            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-200/90 border-l-4 border-l-[#8B1D2C] bg-white px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8B1D2C]/10 text-[#8B1D2C]">
                  <Package size={16} />
                </span>

                <p
                  aria-live="polite"
                  className="text-sm font-medium text-gray-600"
                >
                  {loading ? (
                    "Loading products..."
                  ) : error && products.length === 0 ? (
                    "Products unavailable"
                  ) : (
                    <>
                      Showing{" "}
                      <span className="mx-0.5 inline-flex items-center rounded-md bg-[#0B1324] px-2 py-0.5 text-xs font-bold text-white">
                        {pagination.totalProducts}
                      </span>{" "}
                      {pagination.totalProducts === 1 ? "product" : "products"}
                    </>
                  )}
                </p>
              </div>

              <ProductSort sort={sort} onSortChange={setSort} />
            </div>

            {/* Initial Loading */}

            {loading ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
                {Array.from({ length: 12 }).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            ) : /* Initial Error */

            error && products.length === 0 ? (
              <div
                role="alert"
                className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xs"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                  <AlertCircle size={30} />
                </div>

                <h2 className="text-lg font-bold text-gray-900">
                  Something went wrong
                </h2>

                <p className="mt-2 max-w-md text-sm text-gray-500">{error}</p>

                <button
                  type="button"
                  onClick={retry}
                  className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#701724]"
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              </div>
            ) : /* Empty Products */

            products.length === 0 ? (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xs">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                  <PackageSearch size={30} />
                </div>

                <h2 className="text-lg font-bold text-gray-900">
                  No products found
                </h2>

                <p className="mt-2 max-w-sm text-sm text-gray-500">
                  Try adjusting your search query, category, or price range filters.
                </p>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="mt-5 cursor-pointer rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#701724]"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              /* Product Grid */

              <>
                <div className="grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}

                  {/* Infinite Scroll Skeletons */}

                  {loadingMore &&
                    Array.from({ length: 6 }).map((_, index) => (
                      <ProductSkeleton key={`loading-${index}`} />
                    ))}
                </div>

                {/* Additional Loading Error */}

                {error && (
                  <div
                    role="alert"
                    className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-center"
                  >
                    <p className="text-sm font-medium text-red-600">{error}</p>

                    <button
                      type="button"
                      onClick={retry}
                      className="mt-3 cursor-pointer text-sm font-bold text-[#8B1D2C] hover:underline"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {/* Infinite Scroll Sentinel */}

                <div ref={sentinelRef} className="h-1" aria-hidden="true" />

                {/* Loading More Message */}

                {loadingMore && (
                  <p
                    role="status"
                    className="mt-6 text-center text-sm font-medium text-gray-500"
                  >
                    Loading more products...
                  </p>
                )}

                {/* End of Products */}

                {!hasMore && !loadingMore && !error && (
                  <div className="mt-10 flex items-center justify-center gap-2 border-t border-gray-200/80 pt-6 text-gray-400">
                    <CheckCircle2 size={18} className="text-emerald-500" />

                    <p className="text-sm font-medium">
                      You've viewed all products
                    </p>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default Shop;
