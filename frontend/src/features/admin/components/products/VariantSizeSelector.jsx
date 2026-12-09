import { useState } from "react";
import { Plus, X, AlertCircle } from "lucide-react";

import { VARIANT_SIZE_PRESETS } from "../../utils/variantSizePresets";

function VariantSizeSelector({
  sizeType = "clothing",
  selectedSizes = [],
  onSizeTypeChange,
  onSizesChange,
  disabled = false,
}) {
  const [customSize, setCustomSize] = useState("");
  const [error, setError] = useState("");

  const presetSizes = VARIANT_SIZE_PRESETS[sizeType]?.sizes || [];

  const availableSizes = [...new Set([...presetSizes, ...selectedSizes])];

  // Change size type
  const handleTypeChange = (event) => {
    onSizeTypeChange(event.target.value);
    setCustomSize("");
    setError("");
  };

  // Select or unselect a size
  const handleToggleSize = (size) => {
    if (selectedSizes.includes(size)) {
      onSizesChange(selectedSizes.filter((item) => item !== size));
    } else {
      onSizesChange([...selectedSizes, size]);
    }

    setError("");
  };

  // Select all available sizes
  const handleSelectAll = () => {
    onSizesChange(availableSizes);
    setError("");
  };

  // Clear selected sizes
  const handleClear = () => {
    onSizesChange([]);
    setError("");
  };

  // Add custom size
  const handleAddCustomSize = () => {
    const normalizedSize = customSize.trim().toUpperCase();

    if (!normalizedSize) {
      setError("Please enter a size");
      return;
    }

    if (normalizedSize.length > 30) {
      setError("Size cannot exceed 30 characters");
      return;
    }

    if (
      selectedSizes.some((size) => size.trim().toUpperCase() === normalizedSize)
    ) {
      setError("Size already selected");
      return;
    }

    onSizesChange([...selectedSizes, normalizedSize]);

    setCustomSize("");
    setError("");
  };

  return (
    <div className="space-y-5 rounded-2xl border border-neutral-800/90 bg-neutral-950/60 p-4 shadow-inner sm:p-6">
      {/* Size Type */}
      <div className="space-y-2">
        <label
          htmlFor="variant-size-type"
          className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
        >
          Size Type
        </label>

        <select
          id="variant-size-type"
          value={sizeType}
          onChange={handleTypeChange}
          disabled={disabled}
          className="w-full cursor-pointer rounded-xl border border-neutral-800 bg-neutral-900/90 px-4 py-3 text-sm font-medium text-neutral-100 outline-none transition-colors focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {Object.entries(VARIANT_SIZE_PRESETS).map(([key, preset]) => (
            <option key={key} value={key}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>

      {/* Available Sizes */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
            Available Sizes
          </h3>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              disabled={disabled || !availableSizes.length}
              className="cursor-pointer rounded-lg border border-[#8B1D2C]/35 bg-[#8B1D2C]/15 px-3 py-1 text-xs font-semibold text-[#E5A8B0] transition-colors hover:bg-[#8B1D2C]/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Select All
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={disabled || !selectedSizes.length}
              className="cursor-pointer rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1 text-xs font-semibold text-neutral-400 transition-colors hover:border-neutral-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {availableSizes.map((size) => {
            const isSelected = selectedSizes.includes(size);

            return (
              <button
                key={size}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                onClick={() => handleToggleSize(size)}
                className={`min-w-13 cursor-pointer rounded-xl border px-3.5 py-2.5 text-sm font-bold tracking-wide transition-all duration-150 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? "border-[#8B1D2C] bg-[#8B1D2C] text-white shadow-md shadow-[#8B1D2C]/25"
                    : "border-neutral-800 bg-neutral-900/90 text-neutral-300 hover:border-neutral-600 hover:bg-neutral-800 hover:text-white"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Size */}
      <div className="space-y-2 border-t border-neutral-800/80 pt-4">
        <label
          htmlFor="custom-variant-size"
          className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
        >
          Additional Size
        </label>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id="custom-variant-size"
            type="text"
            value={customSize}
            maxLength={30}
            disabled={disabled}
            placeholder="e.g. UK 13, 4XL"
            onChange={(event) => {
              setCustomSize(event.target.value);
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();

                if (!disabled) {
                  handleAddCustomSize();
                }
              }
            }}
            className="min-w-0 flex-1 rounded-xl border border-neutral-800 bg-neutral-950/80 px-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 outline-none transition-colors focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-50"
          />

          <button
            type="button"
            onClick={handleAddCustomSize}
            disabled={disabled || !customSize.trim()}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-700/80 bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-neutral-600 hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={16} />
            Add
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400"
          >
            <AlertCircle size={13} className="shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {/* Selected Sizes */}
      {selectedSizes.length > 0 && (
        <div className="space-y-3 border-t border-neutral-800/80 pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Selected Sizes ({selectedSizes.length})
          </p>

          <div className="flex flex-wrap gap-2">
            {selectedSizes.map((size) => (
              <div
                key={size}
                className="inline-flex items-center gap-2 rounded-lg border border-[#8B1D2C]/40 bg-[#8B1D2C]/15 px-3 py-1.5 text-xs font-semibold text-[#E5A8B0]"
              >
                <span>{size}</span>

                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove size ${size}`}
                  onClick={() => handleToggleSize(size)}
                  className="cursor-pointer rounded p-0.5 text-[#E5A8B0] transition-colors hover:bg-[#8B1D2C]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default VariantSizeSelector;
