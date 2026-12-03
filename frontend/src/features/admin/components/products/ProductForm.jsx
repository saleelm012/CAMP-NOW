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
    "w-full rounded-xl border border-neutral-800 bg-neutral-950/70 px-4 py-3 text-sm text-neutral-100 outline-none transition-colors placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] disabled:opacity-50";

  const labelClass =
    "block text-xs font-bold uppercase tracking-wider text-neutral-300";

  const sectionClass =
    "space-y-5 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-5 sm:p-7 shadow-sm";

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
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-12">
        <Loader2
          size={32}
          className="animate-spin text-[#8B1D2C]"
        />

        <p className="text-sm font-medium text-neutral-400">
          Loading product form...
        </p>
      </div>
    );
  }

  // Loading error
  if (loadError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-12 text-center">
        <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400">
          <AlertCircle size={26} />
        </div>

        <p className="text-sm font-medium text-red-400 max-w-md">
          {loadError}
        </p>

        <div className="flex items-center gap-3 mt-2">
          <button
            type="button"
            onClick={reloadForm}
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950/80 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <RefreshCw size={16} />
            <span>Try Again</span>
          </button>

          <button
            type="button"
            onClick={handleCancel}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8">

      {/* Page Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-neutral-900/90 border border-neutral-800/90 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-[#8B1D2C]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            aria-label="Back to products"
            className="rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors disabled:opacity-50 cursor-pointer shrink-0"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#8B1D2C]/20 text-[#E5A8B0] border border-[#8B1D2C]/30 mb-2">
              <Package size={13} />
              <span>{isEditing ? "Product Editor" : "New Listing"}</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {isEditing ? (
                <>Edit <span className="text-[#8B1D2C]">Product</span></>
              ) : (
                <>Add <span className="text-[#8B1D2C]">Product</span></>
              )}
            </h1>

            <p className="mt-1 text-sm text-neutral-400">
              {isEditing
                ? "Update product details, media, variants, and inventory."
                : "Create a new product listing for your football store."}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>

        <fieldset
          disabled={submitting}
          className="min-w-0 space-y-6"
        >

          {/* Basic Information */}
          <section className={sectionClass}>

            <div className="flex items-center gap-3 pb-2 border-b border-neutral-800/80">
              <div className="w-10 h-10 rounded-xl bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                <Package size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Basic Information
                </h2>

                <p className="text-xs text-neutral-400">
                  Enter the essential product details and pricing
                </p>
              </div>
            </div>

            {/* Product Name */}
            <div className="space-y-2">

              <label htmlFor="product-name" className={labelClass}>
                Product Name
                <span className="ml-1 text-[#8B1D2C]">*</span>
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
                  <span className="ml-1 text-[#8B1D2C]">*</span>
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
                  <span className="ml-1 text-[#8B1D2C]">*</span>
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
                <span className="ml-1 text-[#8B1D2C]">*</span>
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

                <span className="text-xs text-neutral-500 font-mono">
                  {values.description.length}/3000
                </span>

              </div>

            </div>

          </section>

          {/* Product Images */}
          <section className={sectionClass}>

            <div className="flex items-center gap-3 pb-2 border-b border-neutral-800/80">
              <div className="w-10 h-10 rounded-xl bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                <ImageIcon size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Product Media
                </h2>

                <p className="text-xs text-neutral-400">
                  Upload and crop high-resolution product images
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

            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-neutral-800/80">

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-xl bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                  <ListChecks size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight">
                    Product Highlights
                  </h2>

                  <p className="text-xs text-neutral-400">
                    Add key bullet features to showcase on the product page
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={handleAddHighlight}
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950/70 px-4 py-2.5 text-xs sm:text-sm font-semibold text-neutral-200 hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
              >
                <Plus size={16} />
                <span>Add Highlight</span>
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
                    className="rounded-xl border border-red-900/40 bg-red-950/30 p-3 text-red-400 hover:bg-red-900/50 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <X size={17} />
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

            <div className="flex items-center gap-3 pb-2 border-b border-neutral-800/80">

              <div className="w-10 h-10 rounded-xl bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                <Eye size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Publication Status
                </h2>

                <p className="text-xs text-neutral-400">
                  Control whether this product is visible in the store
                </p>
              </div>

            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4 hover:border-neutral-700/80 transition-colors">

              <div>
                <p className="text-sm font-semibold text-white">
                  Publish Product
                </p>

                <p className="mt-1 text-xs text-neutral-400">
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
                className="h-5 w-5 cursor-pointer rounded border-neutral-700 bg-neutral-900 accent-[#8B1D2C]"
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
            className="mt-6 flex items-start gap-3 rounded-2xl border border-red-800/60 bg-red-950/40 p-4 text-sm text-red-400"
          >
            <AlertCircle size={19} className="shrink-0 mt-0.5" />

            <p>{submitError}</p>
          </div>
        )}

        {/* Form Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-5 shadow-sm">

          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            className="rounded-xl border border-neutral-800 bg-neutral-950/70 px-6 py-3 text-sm font-semibold text-neutral-300 hover:bg-neutral-800/80 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || categories.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#8B1D2C]/30 hover:bg-[#A32335] active:scale-[0.98] transition-all disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />

                <span>{isEditing ? "Updating..." : "Saving..."}</span>
              </>
            ) : (
              <>
                <Save size={18} />

                <span>{isEditing ? "Update Product" : "Add Product"}</span>
              </>
            )}
          </button>

        </div>

      </form>

    </div>
  );
}

export default ProductForm;
