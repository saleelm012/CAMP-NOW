import { ArrowRight } from "lucide-react";

const CartSummary = ({ cart, actionLoading, onCheckout }) => {
  const {
    items,
    totalItems,
    totalQuantity,
    subtotal,
  } = cart;

  const hasUnavailableItems = items.some(
    (item) => !item.isAvailable || !item.hasEnoughStock
  );

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

      <h2 className="text-xl font-bold text-gray-900">
        Order Summary
      </h2>

      <div className="mt-5 space-y-4 border-t border-gray-100 pt-5">

        {/* Total Products */}

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">
            Total products
          </span>

          <span className="font-semibold text-gray-900">
            {totalItems}
          </span>
        </div>

        {/* Total Quantity */}

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">
            Total quantity
          </span>

          <span className="font-semibold text-gray-900">
            {totalQuantity}
          </span>
        </div>

        {/* Subtotal */}

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">
            Subtotal
          </span>

          <span className="font-semibold text-gray-900">
            ₹{subtotal.toLocaleString("en-IN")}
          </span>
        </div>

      </div>

      {/* Estimated Total */}

      <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-5">

        <span className="font-semibold text-gray-900">
          Estimated Total
        </span>

        <span className="text-2xl font-bold text-gray-900">
          ₹{subtotal.toLocaleString("en-IN")}
        </span>

      </div>

      {/* Unavailable Items Warning */}

      {hasUnavailableItems && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          Please remove unavailable items or adjust their
          quantities before proceeding to checkout.
        </div>
      )}

      {/* Checkout Button */}

      <button
        type="button"
        onClick={onCheckout}
        disabled={
          actionLoading ||
          hasUnavailableItems ||
          totalItems === 0
        }
        className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#701724] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Proceed to Checkout

        <ArrowRight size={18} />
      </button>

      <p className="mt-3 text-center text-xs text-gray-500">
        Shipping calculated at checkout
      </p>

    </div>
  );
};

export default CartSummary;