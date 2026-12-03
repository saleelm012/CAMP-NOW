import { AlertCircle, RefreshCw } from "lucide-react";
import ProductCard from "./ProductCard";
import ProductSkeleton from "./ProductSkeleton";

function RelatedProducts({ products = [], loading, error, retry }) {
  if (!loading && !error && products.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 border-t border-gray-200/90 pt-10">
      {/* Section Heading */}

      <div className="mb-7">
        <span className="inline-flex items-center rounded-full bg-[#8B1D2C]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#8B1D2C]">
          Discover More
        </span>

        <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Related <span className="text-[#8B1D2C]">Products</span>
        </h2>

        <p className="mt-1.5 text-sm text-gray-500">
          Customers who viewed this item also explored these products.
        </p>
      </div>

      {/* Loading State */}

      {loading ? (
        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 sm:gap-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProductSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        /* Error State */

        <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 py-10 text-center shadow-xs">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={24} />
          </div>

          <p className="text-sm font-medium text-gray-700">{error}</p>

          <button
            type="button"
            onClick={retry}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#701724]"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : (
        /* Related Products Grid */

        <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 sm:gap-5">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export default RelatedProducts;
