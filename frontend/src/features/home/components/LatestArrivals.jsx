import { useNavigate } from "react-router-dom";
import { ArrowRight, AlertCircle, RefreshCw, Package } from "lucide-react";

import useProducts from "../../product/hooks/useProducts";
import ProductCard from "../../product/components/ProductCard";

const LatestArrivals = () => {
  const navigate = useNavigate();

  const { products, loading, error, retry } = useProducts({
    sort: "latest",
    limit: 4,
  });

  return (
    <section className="space-y-6">
      {/* Section Header */}

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gray-200/80 pb-5">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#8B1D2C]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#8B1D2C]">
            Fresh Collections
          </span>

          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Latest <span className="text-[#8B1D2C]">Arrivals</span>
          </h2>

          <p className="mt-1.5 text-sm text-gray-500">
            Discover the newest additions to our football store.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-800 shadow-2xs transition-all hover:border-[#8B1D2C]/40 hover:bg-[#8B1D2C]/5 hover:text-[#8B1D2C]"
        >
          <span>View All Products</span>
          <ArrowRight size={15} />
        </button>
      </div>

      {/* Loading State */}

      {loading && (
        <div
          role="status"
          aria-label="Loading latest products"
          className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-2xs"
            >
              <div className="relative aspect-square border-b border-gray-100 bg-gray-200">
                <div className="absolute right-3 top-3 h-10 w-10 rounded-full bg-gray-300" />
              </div>

              <div className="flex flex-1 flex-col space-y-3 p-4 sm:p-5">
                <div className="h-3 w-1/3 rounded bg-gray-200" />

                <div className="h-5 w-4/5 rounded bg-gray-200" />

                <div className="h-6 w-1/2 rounded bg-gray-200" />

                <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3.5">
                  <div className="h-3 w-16 rounded bg-gray-200" />
                  <div className="h-3 w-10 rounded bg-gray-200" />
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
            Unable to load products
          </h3>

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
      )}

      {/* Empty State */}

      {!loading && !error && products.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-xs">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
            <Package size={26} />
          </div>

          <h3 className="text-lg font-bold text-gray-900">
            No products available
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            New products will be available soon.
          </p>
        </div>
      )}

      {/* Product Listing */}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};

export default LatestArrivals;
