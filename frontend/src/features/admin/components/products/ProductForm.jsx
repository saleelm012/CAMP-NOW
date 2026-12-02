import {
  ArrowLeft,
  Package,
  ImageIcon,
  ListChecks,
  Plus,
  X,
  Save,
  Loader2,
  AlertCircle,
  RefreshCw,
  Eye,
} from "lucide-react";

import ProductImageUpload from "./ProductImageUpload";
import ProductVariants from "./ProductVariants";

function ProductForm({ form }) {
  const {
    values,
    categories,
    errors,
    loading,
    submitting,
    loadError,
    submitError,
    isEditing,
    handleChange,
    handleSubmit,
    handleCancel,
    reloadForm,
  } = form;

  const inputClass =
    "w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-neutral-600 focus:border-[#8B1D2C] disabled:opacity-50";

  const labelClass =
    "block text-sm font-semibold text-neutral-300";

  const sectionClass =
    "space-y-5 rounded-2xl border border-neutral-800 bg-neutral-950 p-5 sm:p-6";

  const handleAddHighlight = () => {
    handleChange("highlights", [...values.highlights, ""]);
  };

  const handleHighlightChange = (index, value) => {
    const updatedHighlights = values.highlights.map(
      (highlight, highlightIndex) =>
        highlightIndex === index ? value : highlight
    );

    handleChange("highlights", updatedHighlights);
  };

  const handleRemoveHighlight = (index) => {
    handleChange(
      "highlights",
      values.highlights.filter(
        (_, highlightIndex) => highlightIndex !== index
      )
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2
          size={32}
          className="animate-spin text-[#8B1D2C]"
        />

        <p className="text-sm text-neutral-400">
          Loading product form...
        </p>
      </div>
    );
  }

  // Loading error
  if (loadError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <AlertCircle size={36} className="text-red-400" />

        <p className="text-sm text-red-400">
          {loadError}
        </p>

        <button
          type="button"
          onClick={reloadForm}
          className="flex items-center gap-2 rounded-lg bg-neutral-800 px-4 py-2 text-sm text-white"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

        <button
          type="button"
          onClick={handleCancel}
          className="text-sm text-neutral-400 hover:text-white"
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Page Header */}
      <div className="flex items-center gap-4">

        <button
          type="button"
          onClick={handleCancel}
          disabled={submitting}
          aria-label="Back to products"
          className="rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {isEditing ? "Edit Product" : "Add Product"}
          </h1>

          <p className="mt-1 text-sm text-neutral-500">
            {isEditing
              ? "Update product information and inventory."
              : "Create a new product for your football store."}
          </p>
        </div>

      </div>

      <form onSubmit={handleSubmit} noValidate>

        <fieldset
          disabled={submitting}
          className="min-w-0 space-y-6"
        >

          {/* Basic Information */}
          <section className={sectionClass}>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#8B1D2C]/15 p-3">
                <Package
                  size={21}
                  className="text-[#E5A8B0]"
                />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Basic Information
                </h2>

                <p className="text-xs text-neutral-500">
                  Enter the essential product details
                </p>
              </div>
            </div>

            {/* Product Name */}
            <div className="space-y-2">

              <label htmlFor="product-name" className={labelClass}>
                Product Name
                <span className="ml-1 text-red-400">*</span>
              </label>

              <input
                id="product-name"
                type="text"
                value={values.name}
                maxLength={150}
                placeholder="e.g. Barcelona Home Jersey"
                onChange={(e) =>
                  handleChange("name", e.target.value)
                }
                className={inputClass}
              />

              {errors.name && (
                <p className="text-xs text-red-400">
                  {errors.name}
                </p>
              )}

            </div>

            {/* Category and Price */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div className="space-y-2">

                <label
                  htmlFor="product-category"
                  className={labelClass}
                >
                  Category
                  <span className="ml-1 text-red-400">*</span>
                </label>

                <select
                  id="product-category"
                  value={values.category}
                  onChange={(e) =>
                    handleChange("category", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select a category</option>

                  {values.category &&
                    !categories.some(
                      (category) =>
                        category._id === values.category
                    ) && (
                      <option
                        value={values.category}
                        disabled
                      >
                        Unavailable category — select another
                      </option>
                    )}

                  {categories.map((category) => (
                    <option
                      key={category._id}
                      value={category._id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                {categories.length === 0 && (
                  <p className="text-xs text-amber-400">
                    No active categories available.
                    Create or activate a category first.
                  </p>
                )}

                {errors.category && (
                  <p className="text-xs text-red-400">
                    {errors.category}
                  </p>
                )}

              </div>

              {/* Price */}
              <div className="space-y-2">

                <label
                  htmlFor="product-price"
                  className={labelClass}
                >
                  Price (₹)
                  <span className="ml-1 text-red-400">*</span>
                </label>

                <input
                  id="product-price"
                  type="number"
                  min={1}
                  step="any"
                  value={values.price}
                  placeholder="2499"
                  onChange={(e) =>
                    handleChange("price", e.target.value)
                  }
                  className={inputClass}
                />

                {errors.price && (
                  <p className="text-xs text-red-400">
                    {errors.price}
                  </p>
                )}

              </div>

            </div>

            {/* Description */}
            <div className="space-y-2">

              <label
                htmlFor="product-description"
                className={labelClass}
              >
                Description
                <span className="ml-1 text-red-400">*</span>
              </label>

              <textarea
                id="product-description"
                rows={5}
                maxLength={3000}
                value={values.description}
                placeholder="Describe the product, material and features..."
                onChange={(e) =>
                  handleChange("description", e.target.value)
                }
                className={`${inputClass} resize-y`}
              />

              <div className="flex justify-between gap-3">

                <p className="text-xs text-red-400">
                  {errors.description}
                </p>

                <span className="text-xs text-neutral-500">
                  {values.description.length}/3000
                </span>

              </div>

            </div>

          </section>

          {/* Product Images */}
          <section className={sectionClass}>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#8B1D2C]/15 p-3">
                <ImageIcon
                  size={21}
                  className="text-[#E5A8B0]"
                />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Product Media
                </h2>

                <p className="text-xs text-neutral-500">
                  Upload and crop your product images
                </p>
              </div>
            </div>

            <ProductImageUpload
              images={values.images}
              onChange={(images) =>
                handleChange("images", images)
              }
              maxImages={5}
              required
              disabled={submitting}
              error={errors.images}
            />

          </section>

          {/* Product Variants */}
          <ProductVariants
            variants={values.variants}
            onChange={(variants) =>
              handleChange("variants", variants)
            }
            disabled={submitting}
            errors={errors}
          />

          {/* Product Highlights */}
          <section className={sectionClass}>

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-[#8B1D2C]/15 p-3">
                  <ListChecks
                    size={21}
                    className="text-[#E5A8B0]"
                  />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Product Highlights
                  </h2>

                  <p className="text-xs text-neutral-500">
                    Add important product features
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={handleAddHighlight}
                className="flex items-center gap-2 rounded-lg border border-neutral-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
              >
                <Plus size={16} />
                Add Highlight
              </button>

            </div>

            {values.highlights.length === 0 && (
              <p className="text-sm text-neutral-500">
                No highlights added. This section is optional.
              </p>
            )}

            <div className="space-y-3">

              {values.highlights.map((highlight, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3"
                >

                  <input
                    type="text"
                    aria-label={`Highlight ${index + 1}`}
                    value={highlight}
                    placeholder="e.g. Premium breathable fabric"
                    onChange={(e) =>
                      handleHighlightChange(
                        index,
                        e.target.value
                      )
                    }
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveHighlight(index)
                    }
                    aria-label={`Remove highlight ${index + 1}`}
                    className="rounded-lg p-2.5 text-red-400 hover:bg-red-950/40"
                  >
                    <X size={18} />
                  </button>

                </div>
              ))}

            </div>

            {errors.highlights && (
              <p className="text-xs text-red-400">
                {errors.highlights}
              </p>
            )}

          </section>

          {/* Publication Status */}
          <section className={sectionClass}>

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-[#8B1D2C]/15 p-3">
                <Eye size={21} className="text-[#E5A8B0]" />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Publication Status
                </h2>

                <p className="text-xs text-neutral-500">
                  Control product publication
                </p>
              </div>

            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-neutral-800 bg-neutral-900/50 p-4">

              <div>
                <p className="text-sm font-semibold text-white">
                  Publish Product
                </p>

                <p className="mt-1 text-xs text-neutral-500">
                  {values.isPublished
                    ? "Product is marked for publication."
                    : "Product will remain unpublished."}
                </p>
              </div>

              <input
                type="checkbox"
                checked={values.isPublished}
                onChange={(e) =>
                  handleChange(
                    "isPublished",
                    e.target.checked
                  )
                }
                className="h-5 w-5 cursor-pointer accent-[#8B1D2C]"
              />

            </label>

            {errors.isPublished && (
              <p className="text-xs text-red-400">
                {errors.isPublished}
              </p>
            )}

          </section>

        </fieldset>

        {/* Submission Error */}
        {submitError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-900/60 bg-red-950/20 p-4 text-sm text-red-400"
          >
            <AlertCircle size={19} className="shrink-0" />

            <p>{submitError}</p>
          </div>
        )}

        {/* Form Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-neutral-800 bg-neutral-950 p-5">

          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            className="rounded-xl border border-neutral-700 px-6 py-3 text-sm font-semibold text-neutral-300 hover:bg-neutral-800 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || categories.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#A32638] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />

                {isEditing ? "Updating..." : "Saving..."}
              </>
            ) : (
              <>
                <Save size={18} />

                {isEditing ? "Update Product" : "Add Product"}
              </>
            )}
          </button>

        </div>

      </form>

    </div>
  );
}

export default ProductForm;