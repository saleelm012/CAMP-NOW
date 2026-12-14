import { MapPin, Plus, Edit3, CheckCircle2 } from "lucide-react";

const CheckoutAddress = ({
  addresses = [],
  loading,
  error,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  onEditAddress,
  onRetry,
  disabled = false,
}) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Header */}

      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
            <MapPin size={19} />
          </div>

          <div>
            <h2 className="text-base font-bold tracking-tight text-neutral-900 sm:text-lg">
              Delivery Address
            </h2>

            <p className="text-xs text-neutral-500">
              Select where you would like your order delivered.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAddAddress}
          disabled={loading || disabled}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#F5CBD3] bg-[#FDF0F2] px-3.5 py-2 text-xs font-bold text-[#8B1D2C] transition-all duration-200 hover:border-[#8B1D2C] hover:bg-[#8B1D2C] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={14} />
          Add New
        </button>
      </div>

      {/* Body */}

      <div className="p-5 sm:p-6">
        {/* Loading State */}

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-100/80"
              />
            ))}
          </div>
        ) : error ? (
          /* Error State */

          <div className="rounded-2xl border border-red-200 bg-red-50/90 p-5">
            <p role="alert" className="text-sm font-medium text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={onRetry}
              disabled={disabled}
              className="mt-3 cursor-pointer rounded-lg border border-red-200 bg-white px-3.5 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Try Again
            </button>
          </div>
        ) : addresses.length === 0 ? (
          /* Empty State */

          <div className="rounded-2xl border border-dashed border-neutral-300 bg-[#FBFBFC] p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
              <MapPin size={24} />
            </div>

            <h3 className="font-bold text-neutral-900">No saved addresses</h3>

            <p className="mt-1 text-sm text-neutral-500">
              Add a delivery address to continue checkout.
            </p>

            <button
              type="button"
              onClick={onAddAddress}
              disabled={disabled}
              className="mt-5 cursor-pointer rounded-xl bg-[#0B1324] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add Address
            </button>
          </div>
        ) : (
          /* Saved Addresses */

          <div
            role="group"
            aria-label="Select delivery address"
            className="space-y-3.5"
          >
            {addresses.map((address) => {
              const isSelected = selectedAddressId === address._id;

              return (
                <div
                  key={address._id}
                  className={`rounded-2xl border p-4 transition-all duration-200 sm:p-5 ${
                    isSelected
                      ? "border-[#8B1D2C] bg-[#FDF6F7]/70 ring-1 ring-[#8B1D2C]/20 shadow-xs"
                      : "border-neutral-200/90 bg-white hover:border-neutral-300 hover:bg-[#FCFCFD]"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Address Selection */}

                    <input
                      type="radio"
                      id={`checkout-address-${address._id}`}
                      name="deliveryAddress"
                      checked={isSelected}
                      onChange={() => onSelectAddress(address._id)}
                      disabled={disabled}
                      className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-50"
                    />

                    <label
                      htmlFor={`checkout-address-${address._id}`}
                      className={`min-w-0 flex-1 ${
                        disabled ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-neutral-900">
                          {address.fullName}
                        </span>

                        <span className="rounded-md border border-neutral-200 bg-neutral-100/80 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
                          {address.addressType}
                        </span>

                        {address.isDefault && (
                          <span className="rounded-md border border-[#F5CBD3] bg-[#FDF0F2] px-2 py-0.5 text-[11px] font-bold text-[#8B1D2C]">
                            Default
                          </span>
                        )}
                      </div>

                      {/* Address Details */}

                      <div className="mt-2.5 space-y-1 text-sm leading-relaxed text-neutral-600">
                        <p>{address.addressLine1}</p>

                        {address.addressLine2 && <p>{address.addressLine2}</p>}

                        {address.landmark && (
                          <p className="text-neutral-500">
                            Landmark: {address.landmark}
                          </p>
                        )}

                        <p>
                          {address.city}, {address.state} - {address.pincode}
                        </p>

                        <p>{address.country}</p>

                        <p className="pt-1 text-xs font-semibold text-neutral-800 sm:text-sm">
                          Phone: {address.phone}
                        </p>
                      </div>
                    </label>

                    {/* Edit Address */}

                    <button
                      type="button"
                      onClick={() => onEditAddress(address._id)}
                      disabled={disabled}
                      aria-label={`Edit ${address.addressType} address`}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:border-[#8B1D2C]/30 hover:text-[#8B1D2C] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Edit3 size={13} />
                      Edit
                    </button>
                  </div>

                  {/* Selected Indicator */}

                  {isSelected && (
                    <div className="mt-3.5 flex items-center gap-1.5 border-t border-[#8B1D2C]/15 pt-3 text-xs font-bold text-[#8B1D2C]">
                      <CheckCircle2 size={14} />
                      Selected delivery address
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default CheckoutAddress;
