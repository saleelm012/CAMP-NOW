import { useId, useState } from "react";
import { Trash2 } from "lucide-react";

function VariantColorGroup({
  group,
  onColorChange,
  onColorCodeChange,
  onStockChange,
  onBulkStockChange,
  onRemoveSize,
  onRemoveGroup,
  disabled = false,
  canRemove = true,
}) {
  const fieldId = useId();

  const [bulkStock, setBulkStock] = useState("");

  // Bulk stock validation
  const isValidBulkStock =
    bulkStock.trim() !== "" &&
    Number.isSafeInteger(Number(bulkStock)) &&
    Number(bulkStock) >= 0;

  const inputClass =
    "w-full rounded-xl border border-neutral-800 bg-neutral-950/70 px-3.5 py-2.5 text-sm text-neutral-100 outline-none transition-colors placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="space-y-5 rounded-2xl border border-neutral-800/90 bg-neutral-900/50 p-4 sm:p-6">
      {/* Color Group Header */}
      <div className="flex items-center justify-between gap-3 border-b border-neutral-800/80 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="h-4 w-4 shrink-0 rounded-full border border-white/25 shadow-xs"
            style={{
              backgroundColor: /^#[0-9A-Fa-f]{6}$/.test(group.colorCode || "")
                ? group.colorCode
                : "#525252",
            }}
          />

          <h3 className="truncate text-base font-bold tracking-tight text-white">
            {group.color || "New Color"}
          </h3>

          <span className="shrink-0 rounded-full border border-neutral-800 bg-neutral-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-400">
            {group.variants.length}{" "}
            {group.variants.length === 1 ? "size" : "sizes"}
          </span>
        </div>

        <button
          type="button"
          disabled={disabled || !canRemove}
          onClick={onRemoveGroup}
          aria-label="Remove color group"
          className="shrink-0 cursor-pointer rounded-xl border border-red-900/40 bg-red-950/30 p-2 text-red-400 transition-colors hover:bg-red-900/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Color Information */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Color Name */}
        <div className="space-y-2">
          <label
            htmlFor={`${fieldId}-color`}
            className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
          >
            Color Name
          </label>

          <input
            id={`${fieldId}-color`}
            type="text"
            value={group.color}
            maxLength={50}
            placeholder="e.g. Blue"
            disabled={disabled}
            onChange={(e) => onColorChange(e.target.value)}
            className={inputClass}
          />
        </div>

        {/* Color Code */}
        <div className="space-y-2">
          <label
            htmlFor={`${fieldId}-code`}
            className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
          >
            Color Code
          </label>

          <div className="flex items-center gap-2.5">
            <input
              type="color"
              aria-label="Select color"
              value={
                /^#[0-9A-Fa-f]{6}$/.test(group.colorCode || "")
                  ? group.colorCode
                  : "#000000"
              }
              disabled={disabled}
              onChange={(e) => onColorCodeChange(e.target.value)}
              className="h-10.5 w-12 shrink-0 cursor-pointer rounded-xl border border-neutral-800 bg-neutral-950 p-1 disabled:cursor-not-allowed disabled:opacity-50"
            />

            <input
              id={`${fieldId}-code`}
              type="text"
              value={group.colorCode || ""}
              maxLength={7}
              placeholder="#000000"
              disabled={disabled}
              onChange={(e) => onColorCodeChange(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Bulk Stock Management */}
      <div className="space-y-2.5 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4">
        <label
          htmlFor={`${fieldId}-bulk`}
          className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
        >
          Bulk Stock
        </label>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id={`${fieldId}-bulk`}
            type="number"
            min={0}
            step={1}
            value={bulkStock}
            disabled={disabled}
            placeholder="Enter stock quantity"
            onChange={(e) => setBulkStock(e.target.value)}
            className={inputClass}
          />

          <button
            type="button"
            disabled={disabled || !isValidBulkStock || !group.variants.length}
            onClick={() => onBulkStockChange(bulkStock)}
            className="shrink-0 cursor-pointer rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#8B1D2C]/25 transition-all hover:bg-[#A32335] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Apply to All
          </button>
        </div>

        <p className="text-xs text-neutral-500">
          Set the same stock for all sizes in this color.
        </p>
      </div>

      {/* Individual Size and Stock Management */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
          Size & Stock
        </h4>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {group.variants.map((variant) => (
            <div
              key={variant.id || variant._id}
              className="flex items-center gap-2.5 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-2.5 transition-colors hover:border-neutral-700/80"
            >
              {/* Size */}
              <span className="inline-flex min-w-12 shrink-0 items-center justify-center rounded-lg border border-neutral-700/80 bg-neutral-900 px-2.5 py-1.5 text-xs font-bold text-white">
                {variant.size || "No size"}
              </span>

              {/* Stock */}
              <input
                type="number"
                min={0}
                step={1}
                aria-label={`Stock for ${variant.size}`}
                value={variant.stock}
                placeholder="0"
                disabled={disabled}
                onChange={(e) =>
                  onStockChange(variant.id || variant._id, e.target.value)
                }
                className={inputClass}
              />

              {/* Remove Size */}
              <button
                type="button"
                disabled={disabled || group.variants.length <= 1}
                aria-label={`Remove size ${variant.size}`}
                onClick={() => onRemoveSize(variant.id || variant._id)}
                className="shrink-0 cursor-pointer rounded-lg border border-red-900/30 bg-red-950/20 p-2 text-red-400 transition-colors hover:bg-red-900/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default VariantColorGroup;
