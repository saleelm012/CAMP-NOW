import { useNavigate } from "react-router-dom";
import { Heart, AlertCircle, RefreshCw, ArrowLeft, ShoppingBag } from "lucide-react";

import useWishlist from "../hooks/useWishlist";
import ProductCard from "../../product/components/ProductCard";

function Wishlist() {
  const navigate = useNavigate();

  const { products, loading, error, wishlistCount, refreshWishlist } =
    useWishlist();

  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-[1920px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Page Header Banner */}

        <div className="relative mb-6 overflow-hidden rounded-2xl border border-neutral-800/80 bg-[#0B1324] p-5 shadow-md shadow-black/10 sm:p-8">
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

          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-xs transition hover:border-white/30 hover:bg-white/20 hover:text-white"
              >
                <ArrowLeft size={14} />
                Back to Shop
              </button>

              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C81E3A]/40 bg-[#C81E3A]/20 text-[#F4B4BF] sm:h-11 sm:w-11">
                  <Heart size={21} fill="currentColor" />
                </span>

                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  My <span className="text-[#E5A8B0]">Wishlist</span>
                </h1>
              </div>

              <p className="mt-2 text-sm text-neutral-300/85">
                {!loading && !error
                  ? `${wishlistCount} saved ${
                      wishlistCount === 1 ? "product" : "products"
                    } ready whenever you are.`
                  : "Your favourite football kits, boots, and gear, all in one place."}
              </p>
            </div>

            {!loading && !error && (
              <div className="flex items-center gap-3 self-start rounded-xl border border-white/15 bg-black/35 px-4 py-2.5 backdrop-blur-xs sm:self-auto">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C81E3A]/25 text-[#F4B4BF]">
                  <Heart size={17} />
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Saved Items
                  </p>
                  <p className="text-lg font-extrabold leading-tight text-white">
                    {wishlistCount}{" "}
                    <span className="text-sm font-semibold text-neutral-300">
                      {wishlistCount === 1 ? "item" : "items"}
                    </span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Loading State */}

        {loading ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-2xs"
              >
                <div className="relative aspect-square border-b border-gray-100 bg-gray-200">
                  <div className="absolute right-3 top-3 h-10 w-10 rounded-full bg-gray-300" />
                </div>

                <div className="flex flex-1 flex-col space-y-3 p-4 sm:p-5">
                  <div className="h-3 w-1/3 rounded bg-gray-200" />
                  <div className="h-4 w-4/5 rounded bg-gray-200" />
                  <div className="h-5 w-1/2 rounded bg-gray-200" />
                  <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3.5">
                    <div className="h-3 w-16 rounded bg-gray-200" />
                    <div className="h-3 w-10 rounded bg-gray-200" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */

          <div
            role="alert"
            className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center shadow-xs"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <AlertCircle size={30} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Unable to load wishlist
            </h2>

            <p className="mt-2 max-w-md text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={refreshWishlist}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#701724]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          /* Empty Wishlist State */

          <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-gray-200/90 bg-white px-6 py-16 text-center shadow-xs sm:py-20">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#8B1D2C]/20 bg-linear-to-br from-[#8B1D2C]/15 to-[#8B1D2C]/5 text-[#8B1D2C] shadow-2xs">
              <Heart size={36} strokeWidth={1.8} />
            </div>

            <h2 className="mt-6 text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
              Your wishlist is empty
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Save your favourite football jerseys, boots, and accessories here
              and find them whenever you are ready to shop.
            </p>

            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-7 py-3 text-sm font-semibold text-white shadow-sm shadow-[#8B1D2C]/25 transition hover:bg-[#701724]"
            >
              <ShoppingBag size={17} />
              Explore Products
            </button>
          </div>
        ) : (
          /* Wishlist Products */

          <>
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-200/90 border-l-4 border-l-[#8B1D2C] bg-white px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8B1D2C]/10 text-[#8B1D2C]">
                  <Heart size={16} fill="currentColor" />
                </span>

                <p className="text-sm font-medium text-gray-600">
                  Showing{" "}
                  <span className="mx-0.5 inline-flex items-center rounded-md bg-[#0B1324] px-2 py-0.5 text-xs font-bold text-white">
                    {wishlistCount}
                  </span>{" "}
                  saved {wishlistCount === 1 ? "product" : "products"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-gray-200 bg-[#FBFBFC] px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-700 transition hover:border-[#8B1D2C]/40 hover:bg-white hover:text-[#8B1D2C] sm:self-auto"
              >
                <ShoppingBag size={14} />
                Continue Shopping
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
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
          </>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
