import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImageOff, ArrowUpRight, Heart } from "lucide-react";
import useWishlist from "../../wishlist/hooks/useWishlist";

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(price);
};

function ProductImage({ image, name }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="relative aspect-square overflow-hidden border-b border-gray-100 bg-neutral-50">
      {image && !imageFailed ? (
        <img
          src={image}
          alt={name}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-400">
          <ImageOff size={38} />
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, onBeforeNavigate }) {
  const navigate = useNavigate();

  const { isWishlisted, toggleWishlist, actionLoading, loading, error } =
    useWishlist();

  const wishlisted = isWishlisted(product._id);

  const { originalPrice, finalPrice, discountPercentage } = product.pricing;

  const hasDiscount = discountPercentage > 0;

  // Handle Product Navigation

  const handleProductClick = () => {
    onBeforeNavigate?.();

    navigate(`/products/${product._id}`);
  };

  return (
    <div className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-[#8B1D2C]/40 hover:shadow-lg">
      {/* Wishlist Button */}

      <button
        type="button"
        onClick={() => toggleWishlist(product._id)}
        disabled={loading || actionLoading || Boolean(error)}
        aria-label={`Wishlist: ${product.name}`}
        aria-pressed={wishlisted}
        title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={`absolute right-3 top-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
          wishlisted
            ? "border-[#8B1D2C]/20 bg-red-50 text-[#8B1D2C]"
            : "border-gray-200 bg-white text-gray-500 hover:border-[#8B1D2C] hover:text-[#8B1D2C]"
        }`}
      >
        <Heart
          size={20}
          fill={wishlisted ? "currentColor" : "none"}
          strokeWidth={1.8}
        />
      </button>

      {/* Product Navigation Button */}

      <button
        type="button"
        onClick={handleProductClick}
        className="flex h-full w-full flex-1 cursor-pointer flex-col text-left"
      >
        <div className="relative w-full">
          <ProductImage
            key={product.image || "no-image"}
            image={product.image}
            name={product.name}
          />

          {hasDiscount && (
            <span className="absolute left-3 top-3 rounded-md bg-[#8B1D2C] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs">
              {discountPercentage}% OFF
            </span>
          )}
        </div>

        <div className="flex w-full flex-1 flex-col p-4 sm:p-5">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            {product.category?.name}
          </p>

          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 transition-colors group-hover:text-[#8B1D2C] sm:text-base">
              {product.name}
            </h3>

            <ArrowUpRight
              size={17}
              className="mt-0.5 shrink-0 text-gray-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#8B1D2C]"
            />
          </div>

          {/* Price Block */}

          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight text-gray-900 sm:text-xl">
              {formatPrice(finalPrice)}
            </span>

            {hasDiscount && (
              <>
                <span className="text-xs text-gray-400 line-through sm:text-sm">
                  {formatPrice(originalPrice)}
                </span>

                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Save {discountPercentage}%
                </span>
              </>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3.5">
            {product.totalStock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                In Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                Out of Stock
              </span>
            )}

            <span className="text-[11px] font-bold text-gray-400 transition-colors group-hover:text-[#8B1D2C]">
              View →
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}

export default ProductCard;
