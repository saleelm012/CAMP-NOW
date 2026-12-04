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
    <div className="space-y-6 rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs sm:p-7">
      {/* Category & Product Name */}

      <div>
        <span className="inline-flex items-center rounded-full bg-[#8B1D2C]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#8B1D2C]">
          {product.category?.name}
        </span>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          {product.name}
        </h1>
      </div>

      {/* Discount & Availability */}

      <div className="flex flex-wrap items-center gap-2.5">
        {hasDiscount && (
          <span className="rounded-md bg-[#8B1D2C] px-2.5 py-1 text-xs font-bold tracking-wide text-white shadow-2xs">
            {pricing.discountPercentage}% OFF
          </span>
        )}

        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${
            product.isAvailable
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-600"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              product.isAvailable
                ? "bg-emerald-500"
                : "bg-red-500"
            }`}
          />

          <span className="text-xs font-bold">
            {product.isAvailable ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </div>

      {/* Amazon / Flipkart Style Product Pricing Box */}

      <div className="rounded-xl border border-gray-200/80 bg-[#FBFBFC] p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-extrabold tracking-tight text-gray-900">
            {formatPrice(pricing.finalPrice)}
          </span>

          {hasDiscount && (
            <span className="text-base text-gray-400 line-through sm:text-lg">
              {formatPrice(pricing.originalPrice)}
            </span>
          )}

          {hasDiscount && (
            <span className="rounded-md bg-emerald-100/80 px-2 py-0.5 text-xs font-bold text-emerald-800">
              {pricing.discountPercentage}% off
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
        <div className="flex items-start gap-3 rounded-xl border border-[#8B1D2C]/20 bg-[#8B1D2C]/5 p-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8B1D2C]/15 text-[#8B1D2C]">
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

      {/* Variant Selection & Product Actions */}

      {children && (
        <div className="border-y border-gray-100 py-6">
          {children}
        </div>
      )}

      {/* Wishlist Action */}

      <WishlistButton productId={product._id} />

      {/* Product Description */}

      {product.description && (
        <div>
          <h2 className="mb-2.5 text-base font-bold uppercase tracking-wider text-gray-900">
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
          <h2 className="mb-4 text-base font-bold uppercase tracking-wider text-gray-900">
            Key Highlights
          </h2>

          <ul className="space-y-3">
            {product.highlights.map((highlight, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle2
                  size={17}
                  className="mt-1 shrink-0 text-emerald-600"
                />

                <span className="text-sm leading-6 text-gray-600">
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