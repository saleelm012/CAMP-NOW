import { Check } from "lucide-react";

function ProductVariantSelector({
  variants = [],
  selectedColor,
  selectedSize,
  onColorChange,
  onSizeChange,
}) {
  const colors = Array.from(
    new Map(
      variants.map((variant) => [
        variant.color,
        {
          name: variant.color,
          code: variant.colorCode,
        },
      ]),
    ).values(),
  );

  const availableSizes = variants.filter(
    (variant) => variant.color === selectedColor,
  );

  const selectedVariant = variants.find(
    (variant) =>
      variant.color === selectedColor && variant.size === selectedSize,
  );

  return (
    <div className="space-y-6">
      {/* Color Selection */}

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-700">
          Color:
          <span className="ml-2 font-semibold capitalize text-gray-900">
            {selectedColor || "Select color"}
          </span>
        </h3>

        <div className="flex flex-wrap gap-2.5">
          {colors.map((color) => {
            const isSelected = selectedColor === color.name;

            const isAvailable = variants.some(
              (variant) => variant.color === color.name && variant.stock > 0,
            );

            return (
              <button
                key={color.name}
                type="button"
                disabled={!isAvailable}
                onClick={() => onColorChange(color.name)}
                aria-label={`Select ${color.name} color`}
                aria-pressed={isSelected}
                title={color.name}
                className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border-2 px-3.5 py-2 transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                  isSelected
                    ? "border-[#8B1D2C] bg-[#8B1D2C]/6 ring-2 ring-[#8B1D2C]/15"
                    : "border-gray-200 bg-white hover:border-gray-400"
                }`}
              >
                <span
                  className="h-5 w-5 rounded-full border border-gray-300 shadow-2xs"
                  style={{
                    backgroundColor: color.code || "#E5E7EB",
                  }}
                />

                <span className="text-sm font-medium capitalize text-gray-800">
                  {color.name}
                </span>

                {isSelected && <Check size={15} className="text-[#8B1D2C]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Selection */}

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-700">
          Size:
          <span className="ml-2 font-semibold text-gray-900">
            {selectedSize || "Select size"}
          </span>
        </h3>

        {!selectedColor ? (
          <p className="rounded-xl border border-dashed border-gray-200 bg-[#FBFBFC] px-4 py-3 text-sm text-gray-500">
            Please select a color first to view available sizes.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {availableSizes.map((variant) => {
              const isSelected = selectedSize === variant.size;

              const isAvailable = variant.stock > 0;

              return (
                <button
                  key={variant._id}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => onSizeChange(variant.size)}
                  aria-pressed={isSelected}
                  title={
                    isAvailable
                      ? variant.size
                      : `${variant.size} - Out of stock`
                  }
                  className={`min-h-11 min-w-13 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
                    !isAvailable
                      ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                      : isSelected
                        ? "cursor-pointer border-[#8B1D2C] bg-[#8B1D2C] text-white shadow-xs"
                        : "cursor-pointer border-gray-200 bg-white text-gray-800 hover:border-[#8B1D2C]/60 hover:text-[#8B1D2C]"
                  }`}
                >
                  {variant.size}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Variant Stock */}

      {selectedVariant && (
        <div
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200/80 bg-[#FBFBFC] px-3 py-2 text-xs font-bold sm:text-sm"
        >
          {selectedVariant.stock > 0 ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-emerald-700">
                {selectedVariant.stock} items available
              </span>
            </>
          ) : (
            <span className="text-red-600">Out of stock</span>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductVariantSelector;
