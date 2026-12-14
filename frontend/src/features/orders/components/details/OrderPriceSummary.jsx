import { Receipt } from "lucide-react";

import { formatCurrency } from "../../utils/orderStatusUtils";

const OrderPriceSummary = ({ pricing }) => {
  if (!pricing) {
    return (
      <section className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-neutral-900">Price Summary</h2>

        <p className="mt-2.5 text-sm text-neutral-500">
          Pricing information unavailable.
        </p>
      </section>
    );
  }

  const { subtotal, discount, shippingCharge, tax, totalAmount } = pricing;

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Brand Accent Strip */}
      <div
        aria-hidden="true"
        className="h-1 w-full"
        style={{
          background:
            "linear-gradient(90deg, #0B1324 0%, #8B1D2C 60%, #C81E3A 100%)",
        }}
      />

      {/* Section Header */}

      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <Receipt size={19} />
        </div>

        <h2 className="text-base font-bold tracking-tight text-neutral-900">
          Price Summary
        </h2>
      </div>

      {/* Price Breakdown */}

      <div className="space-y-4 p-5">
        <div className="space-y-3 rounded-2xl border border-neutral-200/80 bg-[#FBFBFC] p-4">
          {/* Subtotal */}

          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">Subtotal</span>

            <span className="text-sm font-semibold text-neutral-900">
              {formatCurrency(subtotal)}
            </span>
          </div>

          {/* Discount */}

          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">Discount</span>

            <span className="text-sm font-semibold text-emerald-600">
              {discount > 0
                ? `- ${formatCurrency(discount)}`
                : formatCurrency(discount)}
            </span>
          </div>

          {/* Shipping Charge */}

          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">Shipping Charge</span>

            <span
              className={`text-sm font-semibold ${
                shippingCharge === 0 ? "text-emerald-600" : "text-neutral-900"
              }`}
            >
              {shippingCharge === 0 ? "FREE" : formatCurrency(shippingCharge)}
            </span>
          </div>

          {/* Tax */}

          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-neutral-500">Tax</span>

            <span className="text-sm font-semibold text-neutral-900">
              {formatCurrency(tax)}
            </span>
          </div>

          {/* Grand Total */}

          <div className="flex items-center justify-between gap-3 border-t border-dashed border-neutral-300 pt-4">
            <span className="text-base font-bold text-neutral-900">
              Grand Total
            </span>

            <span className="text-xl font-extrabold tracking-tight text-[#8B1D2C]">
              {formatCurrency(totalAmount)}
            </span>
          </div>
        </div>

        {/* Total Savings */}

        {discount > 0 && (
          <div className="rounded-xl border border-emerald-200/90 bg-emerald-50 px-3.5 py-2.5 text-center">
            <p className="text-xs font-semibold text-emerald-700">
              You saved {formatCurrency(discount)} on this order.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default OrderPriceSummary;
