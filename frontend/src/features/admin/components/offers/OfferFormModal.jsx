import { X, Tag, Loader2, AlertCircle, RefreshCw } from "lucide-react";

import useOfferForm from "../../hooks/useOfferForm";

const inputStyle =
  "w-full rounded-xl border border-neutral-800 bg-neutral-950/70 px-4 py-3 text-sm text-neutral-100 outline-none transition-colors placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] disabled:opacity-50";

const labelStyle =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-300";

const FieldError = ({ message }) => {
  if (!message) return null;

  return <p className="mt-1.5 text-xs text-red-400">{message}</p>;
};

const formatPrice = (price) => {
  return Number(price).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });
};

const OfferFormModal = ({ offer = null, onSubmit, onClose }) => {
  const {
    isEditing,

    values,
    errors,

    products,
    categories,

    loading,
    loadError,
    submitting,

    selectedProduct,
    discountedPrice,

    handleChange,
    handleSubmit,
    reloadTargets,
  } = useOfferForm({
    offer,
    onSubmit,
    onClose,
  });

  const selectedProductUnavailable =
    values.productId &&
    !products.some((product) => product._id === values.productId);

  const selectedCategoryUnavailable =
    values.categoryId &&
    !categories.some((category) => category._id === values.categoryId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-form-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl"
      >
        {/* Modal Header */}

        <div className="flex items-center justify-between border-b border-neutral-800/80 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#8B1D2C]/30 bg-[#8B1D2C]/20 text-[#E5A8B0]">
              <Tag size={20} />
            </div>

            <div>
              <h2
                id="offer-form-title"
                className="text-lg font-bold tracking-tight text-white"
              >
                {isEditing ? "Edit Offer" : "Create Offer"}
              </h2>

              <p className="mt-0.5 text-xs text-neutral-400">
                {isEditing
                  ? "Update promotional offer details"
                  : "Configure a new promotional discount"}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close offer form"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Loading State */}

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-neutral-400">
            <Loader2 size={32} className="animate-spin text-[#8B1D2C]" />

            <p className="text-sm font-medium">
              Loading products and categories...
            </p>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-800/60 bg-red-950/60 text-red-400">
              <AlertCircle size={26} />
            </div>

            <p className="text-sm font-medium text-red-400 max-w-md">
              {loadError}
            </p>

            <button
              type="button"
              onClick={reloadTargets}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950/80 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 cursor-pointer"
            >
              <RefreshCw size={16} />
              <span>Try Again</span>
            </button>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-col"
          >
            {/* Form Body */}

            <div className="overflow-y-auto px-6 py-6">
              <fieldset disabled={submitting} className="space-y-6">
                {/* Offer Name */}

                <div>
                  <label htmlFor="offer-name" className={labelStyle}>
                    Offer Name <span className="text-[#8B1D2C]">*</span>
                  </label>

                  <input
                    id="offer-name"
                    type="text"
                    maxLength={100}
                    value={values.name}
                    placeholder="e.g. Weekend Matchday Sale"
                    onChange={(event) =>
                      handleChange("name", event.target.value)
                    }
                    className={inputStyle}
                  />

                  <FieldError message={errors.name} />
                </div>

                {/* Offer Type */}

                <div>
                  <label className={labelStyle}>
                    Offer Type <span className="text-[#8B1D2C]">*</span>
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    {["product", "category"].map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={values.offerType === type}
                        onClick={() => {
                          if (values.offerType !== type) {
                            handleChange("offerType", type);
                          }
                        }}
                        className={`rounded-xl border px-4 py-3 text-sm font-semibold capitalize transition-all cursor-pointer ${
                          values.offerType === type
                            ? "border-[#8B1D2C] bg-[#8B1D2C]/20 text-white shadow-sm shadow-[#8B1D2C]/20"
                            : "border-neutral-800 bg-neutral-950/70 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200"
                        }`}
                      >
                        {type} Offer
                      </button>
                    ))}
                  </div>

                  <FieldError message={errors.offerType} />
                </div>

                {/* Product Selection */}

                {values.offerType === "product" && (
                  <div>
                    <label htmlFor="offer-product" className={labelStyle}>
                      Select Product <span className="text-[#8B1D2C]">*</span>
                    </label>

                    <select
                      id="offer-product"
                      value={values.productId}
                      onChange={(event) =>
                        handleChange("productId", event.target.value)
                      }
                      className={inputStyle}
                    >
                      <option value="">Select a product</option>

                      {selectedProductUnavailable && (
                        <option value={values.productId} disabled>
                          Previous product unavailable
                        </option>
                      )}

                      {products.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.name}
                          {" — "}
                          {formatPrice(product.price)}
                          {!product.isPublished ? " (Unpublished)" : ""}
                        </option>
                      ))}
                    </select>

                    {products.length === 0 && (
                      <p className="mt-2 text-xs text-amber-400">
                        No available products found.
                      </p>
                    )}

                    <FieldError message={errors.productId} />
                  </div>
                )}

                {/* Category Selection */}

                {values.offerType === "category" && (
                  <div>
                    <label htmlFor="offer-category" className={labelStyle}>
                      Select Category <span className="text-[#8B1D2C]">*</span>
                    </label>

                    <select
                      id="offer-category"
                      value={values.categoryId}
                      onChange={(event) =>
                        handleChange("categoryId", event.target.value)
                      }
                      className={inputStyle}
                    >
                      <option value="">Select a category</option>

                      {selectedCategoryUnavailable && (
                        <option value={values.categoryId} disabled>
                          Previous category unavailable
                        </option>
                      )}

                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {categories.length === 0 && (
                      <p className="mt-2 text-xs text-amber-400">
                        No active categories found.
                      </p>
                    )}

                    <FieldError message={errors.categoryId} />
                  </div>
                )}

                {/* Discount Percentage */}

                <div>
                  <label htmlFor="offer-discount" className={labelStyle}>
                    Discount Percentage <span className="text-[#8B1D2C]">*</span>
                  </label>

                  <div className="relative">
                    <input
                      id="offer-discount"
                      type="number"
                      min="1"
                      max="90"
                      step="any"
                      value={values.discountPercentage}
                      placeholder="Enter discount"
                      onChange={(event) =>
                        handleChange("discountPercentage", event.target.value)
                      }
                      className={`${inputStyle} pr-12`}
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-neutral-400">
                      %
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-neutral-500">
                    Allowed discount range: 1% – 90%
                  </p>

                  <FieldError message={errors.discountPercentage} />
                </div>

                {/* Price Preview */}

                {values.offerType === "product" &&
                  selectedProduct &&
                  discountedPrice !== null && (
                    <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4 shadow-inner">
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        Price Preview
                      </p>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-neutral-400">
                            Original Price
                          </p>

                          <p className="mt-1 text-lg font-medium text-neutral-400 line-through">
                            {formatPrice(selectedProduct.price)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-neutral-400">
                            Offer Price
                          </p>

                          <p className="mt-1 text-xl font-extrabold text-emerald-400">
                            {formatPrice(discountedPrice)}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-neutral-500">
                        Preview only. Original product price will remain
                        unchanged.
                      </p>
                    </div>
                  )}

                {/* Offer Dates */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="offer-start-date" className={labelStyle}>
                      Start Date & Time <span className="text-[#8B1D2C]">*</span>
                    </label>

                    <input
                      id="offer-start-date"
                      type="datetime-local"
                      value={values.startDate}
                      onChange={(event) =>
                        handleChange("startDate", event.target.value)
                      }
                      className={`${inputStyle} scheme-dark`}
                    />

                    <FieldError message={errors.startDate} />
                  </div>

                  <div>
                    <label htmlFor="offer-end-date" className={labelStyle}>
                      End Date & Time <span className="text-[#8B1D2C]">*</span>
                    </label>

                    <input
                      id="offer-end-date"
                      type="datetime-local"
                      value={values.endDate}
                      min={values.startDate || undefined}
                      onChange={(event) =>
                        handleChange("endDate", event.target.value)
                      }
                      className={`${inputStyle} scheme-dark`}
                    />

                    <FieldError message={errors.endDate} />
                  </div>
                </div>

                <p className="text-xs text-neutral-500">
                  Dates and times use your local timezone.
                </p>

                {/* Active Status */}

                <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4 hover:border-neutral-700/80 transition-colors">
                  <label
                    htmlFor="offer-active"
                    className="flex cursor-pointer items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Enable Offer
                      </p>

                      <p className="mt-0.5 text-xs text-neutral-400">
                        Apply this offer during its scheduled period.
                      </p>
                    </div>

                    <input
                      id="offer-active"
                      type="checkbox"
                      checked={values.isActive}
                      onChange={(event) =>
                        handleChange("isActive", event.target.checked)
                      }
                      className="h-5 w-5 shrink-0 cursor-pointer rounded border-neutral-700 bg-neutral-900 accent-[#8B1D2C]"
                    />
                  </label>

                  <FieldError message={errors.isActive} />
                </div>

                {/* General Form Error */}

                {errors.form && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-xl border border-red-800/60 bg-red-950/50 p-3.5 text-xs text-red-400"
                  >
                    <AlertCircle size={16} className="shrink-0" />

                    <span>{errors.form}</span>
                  </div>
                )}
              </fieldset>
            </div>

            {/* Modal Footer */}

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-neutral-800/80 bg-neutral-950/40 px-6 py-4">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="rounded-xl border border-neutral-800 bg-neutral-950/70 px-5 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800/80 hover:text-white disabled:opacity-40 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/30 transition-all hover:bg-[#A32335] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}

                <span>
                  {submitting
                    ? "Saving..."
                    : isEditing
                      ? "Save Changes"
                      : "Create Offer"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default OfferFormModal;
