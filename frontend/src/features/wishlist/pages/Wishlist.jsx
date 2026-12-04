import { useNavigate } from "react-router-dom";
import { Heart, AlertCircle, RefreshCw, ArrowLeft } from "lucide-react";

import useWishlist from "../hooks/useWishlist";
import ProductCard from "../../product/components/ProductCard";

function Wishlist() {
  const navigate = useNavigate();

  const { products, loading, error, wishlistCount, refreshWishlist } =
    useWishlist();

  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-[1920px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}

        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="mb-5 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#8B1D2C]"
          >
            <ArrowLeft size={17} />
            Back to Shop
          </button>

          <div className="flex items-center gap-3">
            <Heart size={30} className="text-[#8B1D2C]" />

            <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
              My Wishlist
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            {!loading && !error
              ? `${wishlistCount} saved ${
                  wishlistCount === 1 ? "product" : "products"
                }`
              : "Your favourite products, all in one place."}
          </p>
        </div>

        {/* Loading State */}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white"
              >
                <div className="aspect-square bg-gray-200" />

                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 rounded bg-gray-200" />
                  <div className="h-4 w-3/4 rounded bg-gray-200" />
                  <div className="h-5 w-1/2 rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */

          <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
            <AlertCircle size={42} className="text-red-500" />

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Unable to load wishlist
            </h2>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={refreshWishlist}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#701724]"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          /* Empty Wishlist State */

          <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#8B1D2C]/10">
              <Heart size={38} className="text-[#8B1D2C]" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-gray-900">
              Your wishlist is empty
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Save your favourite football products here and find them whenever
              you are ready to shop.
            </p>

            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="mt-7 cursor-pointer rounded-xl bg-[#8B1D2C] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#701724]"
            >
              Explore Products
            </button>
          </div>
        ) : (
          /* Wishlist Products */

          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={{
                  ...product,
                  image: product.images?.[0]?.url || null,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
