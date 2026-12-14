import { Banknote, CreditCard, Wallet } from "lucide-react";

// Enable Razorpay Test Payment Only In Development

const TEST_PAYMENT_ENABLED = import.meta.env.DEV;

const PAYMENT_OPTIONS = [
  {
    value: "COD",
    label: "Cash on Delivery",
    description: "Pay when your order is delivered.",
    icon: Banknote,
    enabled: true,
  },
  {
    value: "RAZORPAY",
    label: "Online Payment (Razorpay Test Mode)",
    description: "Test payment only. No real money will be charged.",
    icon: CreditCard,
    enabled: TEST_PAYMENT_ENABLED,
  },
];

const CheckoutPaymentMethod = ({
  paymentMethod,
  onSelectPaymentMethod,
  disabled = false,
}) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Header */}

      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <Wallet size={19} />
        </div>

        <div>
          <h2 className="text-base font-bold tracking-tight text-neutral-900 sm:text-lg">
            Payment Method
          </h2>

          <p className="text-xs text-neutral-500">
            Choose your preferred payment method.
          </p>
        </div>
      </div>

      {/* Payment Options */}

      <div className="p-5 sm:p-6">
        <fieldset
          disabled={disabled}
          aria-label="Payment method"
          className="space-y-3.5"
        >
          {PAYMENT_OPTIONS.map((option) => {
            const Icon = option.icon;

            const isSelected = paymentMethod === option.value;

            const isOptionDisabled = disabled || !option.enabled;

            return (
              <label
                key={option.value}
                htmlFor={`payment-${option.value}`}
                className={`flex items-center gap-4 rounded-2xl border p-4 transition-all duration-200 sm:p-4.5 ${
                  isOptionDisabled
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer"
                } ${
                  isSelected
                    ? "border-[#8B1D2C] bg-[#FDF6F7]/70 ring-1 ring-[#8B1D2C]/20 shadow-xs"
                    : "border-neutral-200/90 bg-white hover:border-neutral-300 hover:bg-[#FCFCFD]"
                }`}
              >
                {/* Radio Button */}

                <input
                  type="radio"
                  id={`payment-${option.value}`}
                  name="paymentMethod"
                  value={option.value}
                  checked={isSelected}
                  disabled={isOptionDisabled}
                  onChange={() => {
                    if (isOptionDisabled) return;

                    onSelectPaymentMethod(option.value);
                  }}
                  className="h-4 w-4 shrink-0 cursor-pointer accent-[#8B1D2C] disabled:cursor-not-allowed"
                />

                {/* Payment Icon */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                    isSelected
                      ? "border-[#F5CBD3] bg-[#FDF0F2] text-[#8B1D2C]"
                      : "border-neutral-200/80 bg-[#FBFBFC] text-neutral-600"
                  }`}
                >
                  <Icon size={20} />
                </div>

                {/* Payment Information */}

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-neutral-900">
                    {option.label}
                  </h3>

                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
                    {option.description}
                  </p>

                  {!option.enabled && (
                    <p className="mt-1 text-xs font-medium text-neutral-500">
                      Temporarily unavailable
                    </p>
                  )}
                </div>
              </label>
            );
          })}
        </fieldset>
      </div>
    </section>
  );
};

export default CheckoutPaymentMethod;
