import {
  Banknote,
  CreditCard,
  Wallet,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { formatWalletAmount } from "../../wallet/utils/walletUtils";

import {
  isSandboxPaymentEnabled,
  isWalletPaymentEnabled,
} from "../../../config/sandboxPayment.js";

// Check Sandbox Payment Availability

const TEST_PAYMENT_ENABLED = isSandboxPaymentEnabled();

const WALLET_PAYMENT_ENABLED = isWalletPaymentEnabled();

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
  {
    value: "WALLET",
    label: "CAMP NOU Wallet",
    description: "Pay using your simulated store credit.",
    icon: Wallet,
    enabled: WALLET_PAYMENT_ENABLED,
  },
];

const CheckoutPaymentMethod = ({
  paymentMethod,
  onSelectPaymentMethod,
  disabled = false,

  walletBalance = null,
  walletLoading = false,
  walletError = "",
  walletPaymentEnabled = false,
  canPayWithWallet = false,
  remainingBalance = null,
  insufficientAmount = null,
  totalAmount = null,
  onRefreshWallet,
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

            const isWallet = option.value === "WALLET";

            const isEnabled =
              option.enabled && (!isWallet || walletPaymentEnabled);

            const isOptionDisabled =
              disabled || !isEnabled || (isWallet && !canPayWithWallet);

            return (
              <div
                key={option.value}
                className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isSelected
                    ? "border-[#8B1D2C] bg-[#FDF6F7]/70 ring-1 ring-[#8B1D2C]/20 shadow-xs"
                    : "border-neutral-200/90 bg-white"
                }`}
              >
                <label
                  htmlFor={`payment-${option.value}`}
                  className={`flex items-center gap-4 p-4 sm:p-4.5 ${
                    isOptionDisabled
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer"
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

                    {!isEnabled && (
                      <p className="mt-1 text-xs font-medium text-neutral-500">
                        Temporarily unavailable
                      </p>
                    )}
                  </div>
                </label>

                {/* Wallet Information */}

                {isWallet && isEnabled && (
                  <div className="mx-4 mb-4 space-y-3 rounded-xl border border-neutral-200/80 bg-white p-4">
                    {/* Available Balance Header */}

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-neutral-500">
                        Available Balance
                      </span>

                      <button
                        type="button"
                        onClick={onRefreshWallet}
                        disabled={
                          disabled ||
                          walletLoading ||
                          typeof onRefreshWallet !== "function"
                        }
                        aria-label="Refresh wallet balance"
                        title="Refresh wallet balance"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-600 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RefreshCw
                          size={14}
                          className={walletLoading ? "animate-spin" : ""}
                        />
                      </button>
                    </div>

                    {/* Wallet Loading */}

                    {walletLoading ? (
                      <div
                        role="status"
                        className="flex items-center gap-2 text-sm text-neutral-500"
                      >
                        <Loader2 size={16} className="animate-spin" />
                        Checking wallet balance...
                      </div>
                    ) : walletError ? (
                      /* Wallet Error */

                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                      >
                        <AlertCircle size={16} className="shrink-0" />

                        <span>{walletError}</span>
                      </div>
                    ) : Number.isSafeInteger(walletBalance) &&
                      walletBalance >= 0 ? (
                      <>
                        {/* Available Balance */}

                        <p className="text-2xl font-extrabold tracking-tight text-[#0B1324]">
                          {formatWalletAmount(walletBalance)}
                        </p>

                        {/* Order Total */}

                        {Number.isSafeInteger(totalAmount) &&
                          totalAmount > 0 && (
                            <div className="flex items-center justify-between gap-3 border-t border-neutral-100 pt-3 text-sm">
                              <span className="text-neutral-500">
                                Order Total
                              </span>

                              <span className="font-semibold text-neutral-900">
                                {formatWalletAmount(totalAmount)}
                              </span>
                            </div>
                          )}

                        {/* Insufficient Balance */}

                        {Number.isSafeInteger(insufficientAmount) &&
                          insufficientAmount > 0 && (
                            <div
                              role="status"
                              className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3"
                            >
                              <AlertCircle
                                size={17}
                                className="mt-0.5 shrink-0 text-amber-700"
                              />

                              <div>
                                <p className="text-xs font-bold text-amber-800">
                                  Insufficient wallet balance
                                </p>

                                <p className="mt-1 text-xs text-amber-700">
                                  You need{" "}
                                  {formatWalletAmount(insufficientAmount)} more
                                  in store credit to use wallet payment.
                                </p>
                              </div>
                            </div>
                          )}

                        {/* Remaining Balance */}

                        {isSelected &&
                          canPayWithWallet &&
                          Number.isSafeInteger(remainingBalance) &&
                          remainingBalance >= 0 && (
                            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                              <span className="text-xs font-semibold text-emerald-700">
                                Balance After Payment
                              </span>

                              <span className="text-sm font-bold text-emerald-800">
                                {formatWalletAmount(remainingBalance)}
                              </span>
                            </div>
                          )}

                        {/* Sufficient Balance */}

                        {!isSelected && canPayWithWallet && (
                          <p className="text-xs font-medium text-emerald-700">
                            Sufficient balance available
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-neutral-500">
                        Wallet balance is currently unavailable.
                      </p>
                    )}

                    {/* Test Mode Information */}

                    <p className="border-t border-neutral-100 pt-3 text-[11px] text-neutral-400">
                      Simulated store credit · Test mode only
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </fieldset>
      </div>
    </section>
  );
};

export default CheckoutPaymentMethod;
