import { Minus, Plus } from "lucide-react";

const QuantitySelector = ({
  quantity = 1,
  maxQuantity = 0,
  onQuantityChange,
  disabled = false,
}) => {
  const isDisabled = disabled || maxQuantity < 1;

  // Decrease Quantity

  const handleDecrease = () => {
    if (isDisabled || quantity <= 1) return;

    onQuantityChange(quantity - 1);
  };

  // Increase Quantity

  const handleIncrease = () => {
    if (isDisabled || quantity >= maxQuantity) return;

    onQuantityChange(quantity + 1);
  };

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
        Quantity
      </h3>

      <div className="flex flex-wrap items-center gap-3.5">
        <div className="inline-flex items-center overflow-hidden rounded-xl border-2 border-gray-200 bg-[#FBFBFC] shadow-2xs">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={handleDecrease}
            disabled={isDisabled || quantity <= 1}
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-gray-700 transition-colors hover:bg-gray-200/70 hover:text-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={16} strokeWidth={2.2} />
          </button>

          <span
            aria-live="polite"
            className="flex h-11 min-w-13 items-center justify-center border-x border-gray-200 bg-white px-2 text-sm font-extrabold text-gray-900"
          >
            {quantity}
          </span>

          <button
            type="button"
            aria-label="Increase quantity"
            onClick={handleIncrease}
            disabled={isDisabled || quantity >= maxQuantity}
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-gray-700 transition-colors hover:bg-gray-200/70 hover:text-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={16} strokeWidth={2.2} />
          </button>
        </div>

        {!isDisabled && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {maxQuantity} available in stock
          </span>
        )}

        {isDisabled && (
          <span className="text-xs font-medium text-gray-500 sm:text-sm">
            Select an available color & size
          </span>
        )}
      </div>
    </div>
  );
};

export default QuantitySelector;
