import { useState } from "react";
import { Plus, Layers, AlertCircle, AlertTriangle, ImageIcon } from "lucide-react";

import VariantSizeSelector from "./VariantSizeSelector";
import VariantColorGroup from "./VariantColorGroup";
import ProductImageUpload from "./ProductImageUpload";
import AdminConfirmationModal from "../common/AdminConfirmationModal";

import {
  normalizeColor,
  normalizeSize,
  createVariant,
  groupVariantsByColor,
  calculateTotalStock,
  generateVariantsForSizes,
} from "../../utils/variantGroupUtils";

import { useNotification } from "../../../../context/NotificationContext";

function ProductVariants({
  variants = [],
  onChange,
  disabled = false,
  errors = {},
}) {
  const { showNotification } = useNotification();

  const [sizeType, setSizeType] = useState("clothing");

  const [confirmation, setConfirmation] = useState(null);

  const [selectedSizes, setSelectedSizes] = useState(() => [
    ...new Set(
      variants.map((variant) => normalizeSize(variant.size)).filter(Boolean),
    ),
  ]);

  const groups = groupVariantsByColor(variants);

  const totalStock = calculateTotalStock(variants);

  const getVariantId = (variant) => variant.id || variant._id;

  // Change size type
  const handleSizeTypeChange = (type) => {
    if (disabled) return;

    setSizeType(type);
    setSelectedSizes([]);
  };

  // Update selected sizes
  const handleSizesChange = (sizes) => {
    if (disabled) return;

    setSelectedSizes(sizes);
  };

  // Add a new color group
  const handleAddColorGroup = () => {
    if (disabled) return;

    if (selectedSizes.length === 0) {
      showNotification("Please select at least one size.", "error");

      return;
    }

    const groupId = crypto.randomUUID();

    const newVariants = selectedSizes.map((size) => ({
      ...createVariant({
        size: normalizeSize(size),
      }),
      groupId,
    }));

    onChange([...variants, ...newVariants]);
  };

  // Update variants belonging to a particular group
  const updateGroupVariants = (group, updater) => {
    if (disabled) return;

    const variantIds = new Set(group.variants.map(getVariantId));

    const updatedVariants = variants.map((variant) => {
      if (!variantIds.has(getVariantId(variant))) {
        return variant;
      }

      return {
        ...updater(variant),
        groupId: group.id,
      };
    });

    onChange(updatedVariants);
  };

  // Change color name
  const handleColorChange = (group, color) => {
    updateGroupVariants(group, (variant) => ({
      ...variant,
      color,
    }));
  };

  // Change color code
  const handleColorCodeChange = (group, colorCode) => {
    updateGroupVariants(group, (variant) => ({
      ...variant,
      colorCode,
    }));
  };

  // Update stock for a particular size
  const handleStockChange = (group, variantId, stock) => {
    updateGroupVariants(group, (variant) =>
      getVariantId(variant) === variantId ? { ...variant, stock } : variant,
    );
  };

  // Apply same stock to every size in the group
  const handleBulkStockChange = (group, stock) => {
    if (
      String(stock).trim() === "" ||
      !Number.isSafeInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return;
    }

    updateGroupVariants(group, (variant) => ({
      ...variant,
      stock,
    }));
  };

  // Check whether all sizes have identical images
  const hasSharedImages = (group) => {
    const firstImages = group.variants[0]?.images || [];

    const getImageKey = (image) => image.file || image.publicId || image.url;

    return group.variants.every((variant) => {
      const images = variant.images || [];

      return (
        images.length === firstImages.length &&
        images.every(
          (image, index) =>
            getImageKey(image) === getImageKey(firstImages[index]),
        )
      );
    });
  };

  // Apply common images to every size
  const handleGroupImagesChange = (group, images) => {
    updateGroupVariants(group, (variant) => ({
      ...variant,
      images: [...images],
    }));
  };

  // Preserve individual images for older products
  const handleVariantImagesChange = (group, variantId, images) => {
    updateGroupVariants(group, (variant) =>
      getVariantId(variant) === variantId ? { ...variant, images } : variant,
    );
  };

  // Add selected sizes to an existing color group
  const handleAddSizesToGroup = (group) => {
    if (disabled) return;

    const existingSizes = group.variants.map((variant) =>
      normalizeSize(variant.size),
    );

    const newSizes = selectedSizes
      .map(normalizeSize)
      .filter((size) => size && !existingSizes.includes(size));

    if (newSizes.length === 0) {
      showNotification(
        "Select a size that is not already in this color group.",
        "error",
      );

      return;
    }

    const allSizes = [...existingSizes, ...newSizes];

    const generatedVariants = generateVariantsForSizes(
      {
        ...group,
        sharedImages: hasSharedImages(group)
          ? group.variants[0]?.images || []
          : [],
      },
      allSizes,
    ).map((variant) => ({
      ...variant,
      groupId: group.id,
    }));

    const existingIds = new Set(group.variants.map(getVariantId));

    onChange([
      ...variants.filter((variant) => !existingIds.has(getVariantId(variant))),
      ...generatedVariants,
    ]);
  };

  // Remove a particular size from the form
  const removeSize = (group, variantId) => {
    if (disabled || group.variants.length <= 1) return;

    const targetExists = group.variants.some(
      (variant) => getVariantId(variant) === variantId,
    );

    if (!targetExists) return;

    const groupVariantIds = new Set(group.variants.map(getVariantId));

    onChange(
      variants
        .filter((variant) => getVariantId(variant) !== variantId)
        .map((variant) =>
          groupVariantIds.has(getVariantId(variant))
            ? { ...variant, groupId: group.id }
            : variant,
        ),
    );
  };

  // Remove an entire color group from the form
  const removeGroup = (group) => {
    if (disabled) return;

    const variantIds = new Set(group.variants.map(getVariantId));

    onChange(
      variants.filter((variant) => !variantIds.has(getVariantId(variant))),
    );
  };

  // Handle individual size removal
  const handleRemoveSize = (group, variantId) => {
    if (disabled || group.variants.length <= 1) return;

    const targetVariant = group.variants.find(
      (variant) => getVariantId(variant) === variantId,
    );

    if (!targetVariant) return;

    // Saved variants require confirmation
    if (targetVariant._id) {
      setConfirmation({
        type: "size",
        groupId: group.id,
        variantId,
        color: group.color,
        colorCode: group.colorCode,
        size: targetVariant.size,
        stock: targetVariant.stock,
      });

      return;
    }

    // Unsaved variants can be removed directly
    removeSize(group, variantId);
  };

  // Handle entire color group removal
  const handleRemoveGroup = (group) => {
    if (disabled) return;

    const hasSavedVariants = group.variants.some((variant) => variant._id);

    // Saved color groups require confirmation
    if (hasSavedVariants) {
      setConfirmation({
        type: "group",
        groupId: group.id,
        color: group.color,
        colorCode: group.colorCode,
        variantCount: group.variants.length,
        stock: calculateTotalStock(group.variants),
      });

      return;
    }

    // Unsaved color groups can be removed directly
    removeGroup(group);
  };

  // Confirm variant or color group removal
  const handleConfirmRemoval = () => {
    if (!confirmation || disabled) return;

    const group = groups.find((item) => item.id === confirmation.groupId);

    if (!group) {
      setConfirmation(null);

      return;
    }

    if (confirmation.type === "size") {
      removeSize(group, confirmation.variantId);
    } else if (confirmation.type === "group") {
      removeGroup(group);
    }

    setConfirmation(null);
  };

  // Cancel removal
  const handleCancelRemoval = () => {
    setConfirmation(null);
  };

  // Get validation errors for a particular variant
  const getVariantErrors = (variant) => {
    const index = variants.findIndex(
      (item) => getVariantId(item) === getVariantId(variant),
    );

    const prefix = `variants.${index}.`;

    return Object.entries(errors)
      .filter(([key]) => key.startsWith(prefix))
      .map(([, message]) => message);
  };

  // Detect duplicate color groups
  const hasDuplicateColor = (group) => {
    const color = normalizeColor(group.color);

    if (!color) return false;

    return groups.some(
      (item) => item.id !== group.id && normalizeColor(item.color) === color,
    );
  };

  return (
    <section className="space-y-6 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-5 shadow-sm sm:p-7">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-neutral-800/80 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#8B1D2C]/30 bg-[#8B1D2C]/20 text-[#E5A8B0]">
            <Layers size={20} />
          </div>

          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">
              Product Variants
            </h2>

            <p className="text-xs text-neutral-400">
              Manage colors, sizes, stock and variant images.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-neutral-800 bg-neutral-950/70 px-3.5 py-1.5 text-xs font-semibold text-neutral-300 sm:self-auto">
          <span>
            {groups.length} {groups.length === 1 ? "Color" : "Colors"}
          </span>
          <span className="text-neutral-600">•</span>
          <span className="text-emerald-400">{totalStock} In Stock</span>
        </div>
      </div>

      {/* Size Selection */}
      <VariantSizeSelector
        sizeType={sizeType}
        selectedSizes={selectedSizes}
        onSizeTypeChange={handleSizeTypeChange}
        onSizesChange={handleSizesChange}
        disabled={disabled}
      />

      {/* Add Color Group Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-800/80 bg-neutral-950/50 px-4 py-3 sm:flex-row sm:items-center">
        <p className="text-xs text-neutral-400">
          {selectedSizes.length > 0
            ? `${selectedSizes.length} ${
                selectedSizes.length === 1 ? "size" : "sizes"
              } ready for your next color group.`
            : "Select one or more sizes above to create a color group."}
        </p>

        <button
          type="button"
          onClick={handleAddColorGroup}
          disabled={disabled || selectedSizes.length === 0}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#8B1D2C]/25 transition-all hover:bg-[#A32335] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={17} />
          Add Color Group
        </button>
      </div>

      {/* Empty State */}
      {groups.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-800 bg-neutral-950/40 p-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-900 text-neutral-500">
            <Layers size={24} />
          </div>

          <p className="text-sm font-semibold text-neutral-300">
            No color groups added
          </p>

          <p className="max-w-sm text-xs text-neutral-500">
            Select sizes and add a color group to get started.
          </p>
        </div>
      )}

      {/* Color Groups */}
      <div className="space-y-5">
        {groups.map((group) => (
          <div
            key={group.id}
            className="space-y-4 rounded-2xl border border-neutral-800/90 bg-neutral-950/40 p-4 shadow-xs sm:p-5"
          >
            <VariantColorGroup
              group={group}
              disabled={disabled}
              canRemove={true}
              onColorChange={(color) => handleColorChange(group, color)}
              onColorCodeChange={(colorCode) =>
                handleColorCodeChange(group, colorCode)
              }
              onStockChange={(variantId, stock) =>
                handleStockChange(group, variantId, stock)
              }
              onBulkStockChange={(stock) => handleBulkStockChange(group, stock)}
              onRemoveSize={(variantId) => handleRemoveSize(group, variantId)}
              onRemoveGroup={() => handleRemoveGroup(group)}
            />

            {/* Duplicate Color Warning */}
            {hasDuplicateColor(group) && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-800/50 bg-amber-950/30 px-4 py-2.5 text-xs font-medium text-amber-300">
                <AlertTriangle size={15} className="shrink-0 text-amber-400" />
                <span>
                  Another group uses this color. Make sure the color and size
                  combinations are unique.
                </span>
              </div>
            )}

            {/* Add More Sizes */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={disabled || selectedSizes.length === 0}
                onClick={() => handleAddSizesToGroup(group)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-700/80 bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                <Plus size={16} />
                Add Selected Sizes
              </button>
            </div>

            {/* Variant Images */}
            <div className="space-y-3 rounded-xl border border-neutral-800/80 bg-neutral-950/50 p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <ImageIcon size={16} className="text-[#E5A8B0]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-200">
                  Color Images
                </h4>
              </div>

              {hasSharedImages(group) ? (
                <>
                  <p className="text-xs leading-relaxed text-neutral-400">
                    These images are shared across all sizes in this color. Main
                    product images are used when no variant images are provided.
                  </p>

                  <ProductImageUpload
                    images={group.variants[0]?.images || []}
                    onChange={(images) =>
                      handleGroupImagesChange(group, images)
                    }
                    maxImages={5}
                    required={false}
                    disabled={disabled}
                  />
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2 rounded-lg border border-amber-800/40 bg-amber-950/25 px-3 py-2 text-xs text-amber-300">
                    <AlertTriangle size={14} className="shrink-0 text-amber-400" />
                    <span>
                      This color has different images for individual sizes.
                      Existing images are preserved separately.
                    </span>
                  </p>

                  <div className="space-y-3">
                    {group.variants.map((variant) => (
                      <div
                        key={getVariantId(variant)}
                        className="space-y-2.5 rounded-xl border border-neutral-800/70 bg-neutral-900/40 p-3.5"
                      >
                        <p className="inline-flex rounded-md border border-neutral-700/80 bg-neutral-900 px-2.5 py-1 text-xs font-bold text-neutral-200">
                          {variant.size}
                        </p>

                        <ProductImageUpload
                          images={variant.images || []}
                          onChange={(images) =>
                            handleVariantImagesChange(
                              group,
                              getVariantId(variant),
                              images,
                            )
                          }
                          maxImages={5}
                          required={false}
                          disabled={disabled}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Variant Validation Errors */}
            {group.variants.map((variant) => {
              const variantErrors = getVariantErrors(variant);

              if (variantErrors.length === 0) {
                return null;
              }

              return (
                <div
                  key={getVariantId(variant)}
                  className="space-y-1.5 rounded-xl border border-red-800/50 bg-red-950/30 p-3.5"
                >
                  <p className="flex items-center gap-1.5 text-xs font-bold text-red-300">
                    <AlertCircle size={13} className="shrink-0" />
                    <span>
                      {variant.color || "Color"} — {variant.size || "Size"}
                    </span>
                  </p>

                  {variantErrors.map((message, index) => (
                    <p key={index} className="pl-4.5 text-xs text-red-400">
                      {message}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* General Variant Error */}
      {errors.variants && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-800/60 bg-red-950/40 p-3.5 text-sm font-medium text-red-400"
        >
          <AlertCircle size={17} className="shrink-0" />
          <p>{errors.variants}</p>
        </div>
      )}

      {/* Inventory Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/70 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Color Groups
          </p>

          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {groups.length}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/70 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Total Variants
          </p>

          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {variants.length}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-900/40 bg-emerald-950/20 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400/80">
            Total Stock
          </p>

          <p className="mt-1.5 text-2xl font-extrabold text-emerald-400">
            {totalStock}
          </p>
        </div>
      </div>

      {/* Variant Removal Confirmation Modal */}
      <AdminConfirmationModal
        isOpen={Boolean(confirmation)}
        title={
          confirmation?.type === "group"
            ? "Remove Color Group?"
            : "Remove Variant?"
        }
        message={
          confirmation?.type === "group"
            ? "Are you sure you want to remove all variants in this color group?"
            : "Are you sure you want to remove this product variant?"
        }
        warning="Existing cart items may become unavailable after saving the product."
        confirmText={
          confirmation?.type === "group" ? "Remove Group" : "Remove Variant"
        }
        onConfirm={handleConfirmRemoval}
        onCancel={handleCancelRemoval}
        disabled={disabled}
      >
        {confirmation && (
          <div className="flex items-center gap-3.5">
            {/* Color Preview */}
            <div
              className="h-11 w-11 shrink-0 rounded-xl border border-white/20 shadow-xs"
              style={{
                backgroundColor: confirmation.colorCode || "#262626",
              }}
            />

            {/* Variant Details */}
            <div className="min-w-0 space-y-1">
              <p className="truncate text-sm font-bold capitalize text-white">
                {confirmation.color || "Unnamed Color"}

                {confirmation.type === "size" && ` — ${confirmation.size}`}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                {confirmation.type === "group" && (
                  <span>{confirmation.variantCount} variants ·</span>
                )}

                <span>
                  {confirmation.type === "group"
                    ? "Total stock"
                    : "Available stock"}
                  : {confirmation.stock}
                </span>
              </div>
            </div>
          </div>
        )}
      </AdminConfirmationModal>
    </section>
  );
}

export default ProductVariants;
