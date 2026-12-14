import { ShoppingBag, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";

import CheckoutProductItem from "./CheckoutProductItem";
import { formatPrice } from "../utils/formatPrice";

const CheckoutOrderSummary = ({
  checkout,
  loading,
  error,
  onRetry,
  canPlaceOrder = false,
  onPlaceOrder,
  placingOrder = false,
  orderCompleted = false,
}) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm">
      {/* Top Brand Accent */}
      <div
        aria-hidden="true"
        className="h-1 w-full"
        style={{
          background:
            "linear-gradient(90deg, #0B1324 0%, #8B1D2C 60%, #C81E3A 100%)",
        }}
      />

      {/* Header */}

      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
            <ShoppingBag size={19} />
          </div>

          <h2 className="text-base font-bold tracking-tight text-neutral-900 sm:text-lg">
            Order Summary
          </h2>
        </div>

        {!loading && !error && checkout?.items?.length > 0 && (
          <span className="rounded-full border border-neutral-200 bg-[#FBFBFC] px-3 py-1 text-xs font-semibold text-neutral-600">
            {checkout.totalItems} items · {checkout.totalQuantity} units
          </span>
        )}
      </div>

      {/* Body */}

      <div className="p-5 sm:p-6">
        {/* Loading State */}

        {loading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2].map((item) => (
              <div key={item} className="flex gap-4">
                <div className="h-22 w-18 rounded-xl bg-neutral-200" />

                <div className="flex-1 space-y-2.5 pt-1">
                  <div className="h-4 w-3/4 rounded bg-neutral-200" />
                  <div className="h-3 w-1/2 rounded bg-neutral-100" />
                  <div className="h-4 w-1/3 rounded bg-neutral-200" />
                </div>
              </div>
            ))}

            <div className="h-32 rounded-2xl bg-neutral-100" />
          </div>
        ) : error ? (
          /* Error State */

          <div className="rounded-2xl border border-red-200 bg-red-50/90 p-5">
            <div className="flex items-start gap-2.5 text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <p className="text-sm font-medium">{error}</p>
            </div>

            <button
              type="button"
              onClick={onRetry}
              disabled={placingOrder || orderCompleted}
              className="mt-4 cursor-pointer rounded-lg border border-red-200 bg-white px-3.5 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Try Again
            </button>
          </div>
        ) : !checkout?.items?.length ? (
          /* Empty State */

          <div className="py-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-neutral-200 bg-[#FBFBFC] text-neutral-400">
              <ShoppingBag size={24} />
            </div>

            <p className="text-sm font-medium text-neutral-500">
              Your cart is empty
            </p>
          </div>
        ) : (
          <>
            {/* Product List */}

            <div className="max-h-90 divide-y divide-neutral-100 overflow-y-auto pr-1">
              {checkout.items.map((item) => (
                <CheckoutProductItem
                  key={`${item.product}-${item.variantId}`}
                  item={item}
                />
              ))}
            </div>

            {/* Pricing Summary */}

            <div className="mt-5 space-y-3 rounded-2xl border border-neutral-200/80 bg-[#FBFBFC] p-4 sm:p-5">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Subtotal</span>

                <span className="font-semibold text-neutral-900">
                  {formatPrice(checkout.pricing.subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Discount</span>

                <span className="font-semibold text-emerald-600">
                  -{formatPrice(checkout.pricing.discount)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Shipping</span>

                <span
                  className={`font-semibold ${
                    checkout.pricing.shippingCharge === 0
                      ? "text-emerald-600"
                      : "text-neutral-900"
                  }`}
                >
                  {checkout.pricing.shippingCharge === 0
                    ? "Free"
                    : formatPrice(checkout.pricing.shippingCharge)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Tax</span>

                <span className="font-semibold text-neutral-900">
                  {formatPrice(checkout.pricing.tax)}
                </span>
              </div>

              {/* Total Amount */}

              <div className="flex items-center justify-between border-t border-neutral-200 pt-4">
                <span className="text-base font-bold text-neutral-900 sm:text-lg">
                  Total Amount
                </span>

                <span className="text-xl font-extrabold tracking-tight text-[#8B1D2C] sm:text-2xl">
                  {formatPrice(checkout.pricing.totalAmount)}
                </span>
              </div>

              {/* Savings */}

              {checkout.pricing.discount > 0 && (
                <div className="rounded-xl border border-emerald-200/90 bg-emerald-50 px-3.5 py-2.5 text-center text-xs font-semibold text-emerald-700 sm:text-sm">
                  You save {formatPrice(checkout.pricing.discount)} on this order
                </div>
              )}
            </div>

            {/* Place Order Button */}

            <button
              type="button"
              onClick={onPlaceOrder}
              aria-busy={placingOrder}
              disabled={
                !canPlaceOrder ||
                placingOrder ||
                orderCompleted ||
                typeof onPlaceOrder !== "function"
              }
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold shadow-md transition-all duration-200 disabled:cursor-not-allowed sm:py-4 sm:text-base ${
                orderCompleted
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-none"
                  : "cursor-pointer bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] text-white shadow-[#8B1D2C]/25 hover:from-[#B51933] hover:to-[#741623] hover:shadow-lg active:scale-[0.98] disabled:opacity-50"
              }`}
            >
              {orderCompleted ? (
                <>
                  <CheckCircle2 size={19} />
                  Order Placed
                </>
              ) : placingOrder ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Placing Order...
                </>
              ) : (
                "Place Order"
              )}
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default CheckoutOrderSummary;
