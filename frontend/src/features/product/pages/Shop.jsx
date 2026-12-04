import { useState, useLayoutEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Package,
  PackageSearch,
  AlertCircle,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import ProductSkeleton from "../components/ProductSkeleton";
import ProductFilters from "../components/ProductFilters";
import ProductSort from "../components/ProductSort";
import Pagination from "../components/Pagination";

import useProducts from "../hooks/useProducts";
import useDebounce from "../hooks/useDebounce";
import useShopRestoration from "../hooks/useShopRestoration";

import useCategories from "../../category/hooks/useCategories";

const DEFAULT_PRICE_RANGE = {
  id: "all",
  minPrice: null,
  maxPrice: null,
};

function Shop() {
  // URL Search and Category Parameters

  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";

  // Shop State Restoration

  const {
    initialPage,
    initialMobileFilters,
    initialSort,
    initialPriceRange,
    isRestoring,
    saveState,
    restoreScroll,
  } = useShopRestoration();

  // Sorting and Filter States

  const [sort, setSort] = useState(initialSort);

  const [priceRange, setPriceRange] = useState(
    initialPriceRange || DEFAULT_PRICE_RANGE,
  );

  const [showMobileFilters, setShowMobileFilters] =
    useState(initialMobileFilters);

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

  const { products, loading, error, pagination, changePage, retry } =
    useProducts({
      search: debouncedSearch,
      category: selectedCategory,
      minPrice: priceRange.minPrice,
      maxPrice: priceRange.maxPrice,
      sort,
      initialPage,
    });

  // Restore Scroll Position

  useLayoutEffect(() => {
    if (
      isRestoring &&
      !loading &&
      !error &&
      !categoriesLoading &&
      pagination.currentPage > 0
    ) {
      restoreScroll();
    }
  }, [
    isRestoring,
    loading,
    error,
    categoriesLoading,
    pagination.currentPage,
    restoreScroll,
  ]);

  // Save Current Shop State

  const handleSaveShopState = () => {
    if (
      loading ||
      error ||
      isRestoring ||
      pagination.currentPage < 1 ||
      search !== debouncedSearch
    ) {
      return;
    }

    saveState({
      currentPage: pagination.currentPage,
      showMobileFilters,
      search: debouncedSearch,
      sort,
      priceRange,
    });
  };

  // Handle Pagination Change

  const handlePageChange = (page) => {
    if (
      loading ||
      isRestoring ||
      !Number.isInteger(page) ||
      page === pagination.currentPage ||
      page < 1 ||
      page > pagination.totalPages
    ) {
      return;
    }

    changePage(page);

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  };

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
    const params = new URLSearchParams(searchParams);

    params.delete("search");
    params.delete("category");

    setSearchParams(params, { replace: true });

    setSort("latest");
    setPriceRange(DEFAULT_PRICE_RANGE);
  };

  // Selected Category Details

  const currentCategory = categories.find(
    (category) => category._id === selectedCategory,
  );

  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-[1920px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Storefront Page Header */}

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
                Discover authentic football jerseys, matchday boots,
                accessories, and training kits.
              </p>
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
            } lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:rounded-2xl lg:[&::-webkit-scrollbar]:hidden lg:scrollbar-none`}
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
                  ) : error ? (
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

            {/* Loading */}

            {loading ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
                {Array.from({
                  length: pagination.limit,
                }).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              /* Error */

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
            ) : products.length === 0 ? (
              /* Empty Products */

              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xs">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                  <PackageSearch size={30} />
                </div>

                <h2 className="text-lg font-bold text-gray-900">
                  No products found
                </h2>

                <p className="mt-2 max-w-sm text-sm text-gray-500">
                  Try adjusting your search query, category, or price range
                  filters.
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
                    <div key={product._id}>
                      <ProductCard
                        product={product}
                        onBeforeNavigate={handleSaveShopState}
                      />
                    </div>
                  ))}
                </div>

                {/* Pagination */}

                <Pagination
                  pagination={pagination}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default Shop;
