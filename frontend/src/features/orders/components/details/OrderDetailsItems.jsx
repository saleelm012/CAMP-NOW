import { Package } from "lucide-react";

import { formatCurrency } from "../../utils/orderStatusUtils";

const OrderDetailsItems = ({ items = [] }) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Section Header */}

      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
            <Package size={19} />
          </div>

          <h2 className="text-base font-bold tracking-tight text-neutral-900">
            Order Items
          </h2>
        </div>

        <span className="rounded-full border border-neutral-200 bg-[#FBFBFC] px-3 py-1 text-xs font-semibold text-neutral-600">
          {items.length} {items.length === 1 ? "product" : "products"}
        </span>
      </div>

      {/* Order Items */}

      {items.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-neutral-500">
          No order items available.
        </p>
      ) : (
        <div className="divide-y divide-neutral-100">
          {items.map((item) => {
            const hasDiscount = item.originalPrice > item.finalPrice;

            const discountAmount = item.originalPrice - item.finalPrice;

            return (
              <article
                key={item._id}
                className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-[#FCFCFD] sm:flex-row sm:items-start sm:px-6"
              >
                {/* Product Image And Information */}

                <div className="flex min-w-0 flex-1 items-start gap-4">
                  {/* Product Image */}

                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-[#FBFBFC] p-1 sm:h-24 sm:w-24">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package size={28} className="text-neutral-400" />
                    )}
                  </div>

                  {/* Product Information */}

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-bold text-neutral-900 sm:text-base">
                      {item.name}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-500 sm:text-sm">
                      {item.color && (
                        <>
                          <span className="capitalize">Color: {item.color}</span>
                          <span className="text-neutral-300">•</span>
                        </>
                      )}

                      {item.size && (
                        <>
                          <span>Size: {item.size}</span>
                          <span className="text-neutral-300">•</span>
                        </>
                      )}

                      <span>Qty: {item.quantity}</span>
                    </div>

                    {/* Product Unit Price */}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-neutral-900">
                        {formatCurrency(item.finalPrice)}
                      </span>

                      {hasDiscount && (
                        <span className="text-xs text-neutral-400 line-through">
                          {formatCurrency(item.originalPrice)}
                        </span>
                      )}
                    </div>

                    {/* Discount Amount */}

                    {hasDiscount && (
                      <p className="mt-1.5 inline-flex items-center rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Save {formatCurrency(discountAmount)} per item
                      </p>
                    )}
                  </div>
                </div>

                {/* Item Total */}

                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-neutral-100 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                  <span className="text-xs font-medium text-neutral-400">
                    Item Total
                  </span>

                  <span className="text-base font-extrabold text-neutral-900">
                    {formatCurrency(item.itemTotal)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default OrderDetailsItems;
