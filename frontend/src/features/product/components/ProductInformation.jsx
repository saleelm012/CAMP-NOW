import { CheckCircle2, Tag } from "lucide-react";
import WishlistButton from "../../wishlist/components/WishlistButton";

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(price);
};

function ProductInformation({ product, children }) {
  const pricing = product.pricing;

  const hasDiscount = pricing.discountPercentage > 0;

  return (
    <div className="space-y-6 rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs sm:p-8">
      {/* Category & Product Name */}

      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center rounded-full bg-[#0B1324] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
            {product.category?.name}
          </span>

          {hasDiscount && (
            <span className="rounded-full bg-[#8B1D2C] px-3 py-1 text-[11px] font-bold tracking-wide text-white shadow-2xs">
              {pricing.discountPercentage}% OFF
            </span>
          )}

          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${
              product.isAvailable
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                product.isAvailable ? "bg-emerald-500" : "bg-red-500"
              }`}
            />

            <span className="text-xs font-bold">
              {product.isAvailable ? "In Stock" : "Out of Stock"}
            </span>
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl">
          {product.name}
        </h1>
      </div>

      {/* Pricing Card */}

      <div className="rounded-2xl border border-gray-200/80 bg-linear-to-br from-[#FBFBFC] via-white to-[#8B1D2C]/4 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-extrabold tracking-tight text-[#0B1324] sm:text-4xl">
            {formatPrice(pricing.finalPrice)}
          </span>

          {hasDiscount && (
            <span className="text-base text-gray-400 line-through sm:text-lg">
              {formatPrice(pricing.originalPrice)}
            </span>
          )}

          {hasDiscount && (
            <span className="rounded-md bg-emerald-100/80 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              Save {pricing.discountPercentage}%
            </span>
          )}
        </div>

        {hasDiscount && (
          <p className="mt-2 text-xs font-semibold text-emerald-700 sm:text-sm">
            Inclusive of all taxes · You save{" "}
            <span className="font-bold">
              {formatPrice(pricing.discountAmount)}
            </span>
          </p>
        )}
      </div>

      {/* Applied Offer */}

      {hasDiscount && pricing.appliedOffer && (
        <div className="flex items-center gap-3.5 rounded-xl border border-[#8B1D2C]/20 bg-linear-to-r from-[#8B1D2C]/8 to-[#0B1324]/4 p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8B1D2C] text-white shadow-xs">
            <Tag size={16} />
          </div>

          <div>
            <p className="text-sm font-bold text-[#8B1D2C]">
              {pricing.appliedOffer.name}
            </p>

            <p className="mt-0.5 text-xs text-gray-600">
              Special promotional discount automatically applied
            </p>
          </div>
        </div>
      )}

      {/* Variant Selection, Quantity & Cart Actions */}

      {children && (
        <div className="space-y-6 border-t border-gray-100 pt-6">
          {children}
        </div>
      )}

      {/* Wishlist Action */}

      <div className="border-b border-gray-100 pb-6">
        <WishlistButton productId={product._id} />
      </div>

      {/* Product Description */}

      {product.description && (
        <div>
          <h2 className="mb-2.5 text-xs font-bold uppercase tracking-widest text-gray-500">
            Product Description
          </h2>

          <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
            {product.description}
          </p>
        </div>
      )}

      {/* Product Highlights */}

      {product.highlights?.length > 0 && (
        <div className="border-t border-gray-100 pt-6">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">
            Key Highlights
          </h2>

          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {product.highlights.map((highlight, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 rounded-xl border border-gray-100 bg-[#FBFBFC] p-3"
              >
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />

                <span className="text-sm leading-snug text-gray-700">
                  {highlight}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default ProductInformation;
