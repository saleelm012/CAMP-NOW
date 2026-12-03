import { Plus, Trash2, Layers } from "lucide-react";
import ProductImageUpload from "./ProductImageUpload";

function ProductVariants({
  variants = [],
  onChange,
  disabled = false,
  errors = {},
}) {
  const handleAddVariant = () => {
    const newVariant = {
      id: crypto.randomUUID(),
      color: "",
      colorCode: "",
      size: "",
      stock: "",
      images: [],
    };

    onChange([...variants, newVariant]);
  };

  const handleRemoveVariant = (index) => {
    if (variants.length <= 1) return;

    onChange(
      variants.filter((_, variantIndex) => variantIndex !== index)
    );
  };

  const handleVariantChange = (index, field, value) => {
    const updatedVariants = variants.map((variant, variantIndex) =>
      variantIndex === index
        ? { ...variant, [field]: value }
        : variant
    );

    onChange(updatedVariants);
  };

  const totalStock = variants.reduce((total, variant) => {
    const stock = Number(variant.stock);

    return total + (
      Number.isSafeInteger(stock) && stock >= 0 ? stock : 0
    );
  }, 0);

  const inputClass =
    "w-full rounded-xl border border-neutral-800 bg-neutral-950/70 px-3.5 py-2.5 text-sm text-neutral-100 outline-none transition-colors placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] disabled:opacity-50";

  return (
    <section className="space-y-5 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-5 sm:p-7 shadow-sm">

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-neutral-800/80">

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
            <Layers size={20} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Product Variants
            </h2>

            <p className="text-xs text-neutral-400">
              Manage colors, sizes, and available stock per variant
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddVariant}
          disabled={disabled}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B1D2C] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/30 hover:bg-[#A32335] active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>Add Variant</span>
        </button>

      </div>

      {/* Inventory Summary */}
      <div className="grid grid-cols-2 gap-3.5">

        <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4 shadow-inner">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Total Variants
          </p>

          <p className="mt-1 text-2xl font-extrabold text-white">
            {variants.length}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4 shadow-inner">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Total Stock
          </p>

          <p className="mt-1 text-2xl font-extrabold text-white">
            {totalStock}
          </p>
        </div>

      </div>

      {errors.variants && (
        <p role="alert" className="text-sm text-red-400">
          {errors.variants}
        </p>
      )}

      {/* Variant Cards */}
      {variants.map((variant, index) => (
        <div
          key={variant.id || variant._id}
          className="space-y-5 rounded-xl border border-neutral-800/80 bg-neutral-950/50 p-4 sm:p-5"
        >

          {/* Variant Header */}
          <div className="flex items-center justify-between pb-2 border-b border-neutral-800/60">

            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 text-xs font-bold text-[#E5A8B0]">
                {index + 1}
              </span>
              <h3 className="text-sm font-bold text-white">
                Variant {index + 1}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => handleRemoveVariant(index)}
              disabled={disabled || variants.length <= 1}
              aria-label={`Remove variant ${index + 1}`}
              className="rounded-lg border border-red-900/40 bg-red-950/30 p-2 text-red-400 hover:bg-red-900/50 hover:text-red-300 transition-colors disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
            >
              <Trash2 size={15} />
            </button>

          </div>

          {/* Variant Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {/* Color */}
            <div className="space-y-2">
              <label
                htmlFor={`variant-color-${index}`}
                className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
              >
                Color <span className="text-[#8B1D2C]">*</span>
              </label>

              <input
                id={`variant-color-${index}`}
                type="text"
                value={variant.color}
                maxLength={50}
                placeholder="e.g. Black"
                disabled={disabled}
                onChange={(e) =>
                  handleVariantChange(index, "color", e.target.value)
                }
                className={inputClass}
              />

              {errors[`variants.${index}.color`] && (
                <p className="text-xs text-red-400">
                  {errors[`variants.${index}.color`]}
                </p>
              )}
            </div>

            {/* Color Code */}
            <div className="space-y-2">
              <label
                htmlFor={`variant-colorCode-${index}`}
                className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
              >
                Color Code
              </label>

              <div className="flex items-center gap-2">

                <input
                  type="color"
                  aria-label={`Select color for variant ${index + 1}`}
                  value={
                    /^#[0-9A-Fa-f]{6}$/.test(variant.colorCode || "")
                      ? variant.colorCode
                      : "#000000"
                  }
                  disabled={disabled}
                  onChange={(e) =>
                    handleVariantChange(
                      index,
                      "colorCode",
                      e.target.value
                    )
                  }
                  className="h-10 w-10 shrink-0 cursor-pointer rounded-xl border border-neutral-800 bg-neutral-950 p-1"
                />

                <input
                  id={`variant-colorCode-${index}`}
                  type="text"
                  value={variant.colorCode || ""}
                  maxLength={7}
                  placeholder="#000000"
                  disabled={disabled}
                  onChange={(e) =>
                    handleVariantChange(
                      index,
                      "colorCode",
                      e.target.value
                    )
                  }
                  className={inputClass}
                />

              </div>

              {errors[`variants.${index}.colorCode`] && (
                <p className="text-xs text-red-400">
                  {errors[`variants.${index}.colorCode`]}
                </p>
              )}
            </div>

            {/* Size */}
            <div className="space-y-2">
              <label
                htmlFor={`variant-size-${index}`}
                className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
              >
                Size <span className="text-[#8B1D2C]">*</span>
              </label>

              <input
                id={`variant-size-${index}`}
                type="text"
                value={variant.size}
                maxLength={30}
                placeholder="e.g. M, XL, UK 8"
                disabled={disabled}
                onChange={(e) =>
                  handleVariantChange(index, "size", e.target.value)
                }
                className={inputClass}
              />

              {errors[`variants.${index}.size`] && (
                <p className="text-xs text-red-400">
                  {errors[`variants.${index}.size`]}
                </p>
              )}
            </div>

            {/* Stock */}
            <div className="space-y-2">
              <label
                htmlFor={`variant-stock-${index}`}
                className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
              >
                Stock <span className="text-[#8B1D2C]">*</span>
              </label>

              <input
                id={`variant-stock-${index}`}
                type="number"
                min={0}
                step={1}
                value={variant.stock}
                placeholder="0"
                disabled={disabled}
                onChange={(e) =>
                  handleVariantChange(index, "stock", e.target.value)
                }
                className={inputClass}
              />

              {errors[`variants.${index}.stock`] && (
                <p className="text-xs text-red-400">
                  {errors[`variants.${index}.stock`]}
                </p>
              )}
            </div>

          </div>

          {/* Variant Images */}
          <div className="border-t border-neutral-800/80 pt-4">

            <ProductImageUpload
              label="Variant Images (Optional)"
              images={variant.images || []}
              maxImages={5}
              disabled={disabled}
              error={errors[`variants.${index}.images`]}
              onChange={(images) =>
                handleVariantChange(index, "images", images)
              }
            />

          </div>

          {errors[`variants.${index}.duplicate`] && (
            <p role="alert" className="text-xs text-red-400">
              {errors[`variants.${index}.duplicate`]}
            </p>
          )}

        </div>
      ))}

      <p className="text-xs leading-relaxed text-neutral-500">
        Each color and size combination must be unique.
        If variant images are not provided, the main product
        images will be used.
      </p>

    </section>
  );
}

export default ProductVariants;
