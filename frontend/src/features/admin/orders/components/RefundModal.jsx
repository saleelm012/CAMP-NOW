import { useState } from "react";
import { createPortal } from "react-dom";

import { X, Wallet, Loader2, AlertCircle, CreditCard } from "lucide-react";

import { formatCurrency } from "../utils/orderFormatters.js";

const MAX_NOTE_LENGTH = 300;

const REFUND_METHOD = Object.freeze({
  ORIGINAL_PAYMENT: "original_payment",
  WALLET: "wallet",
});

const RefundModal = ({ order, actionLoading, onClose, onConfirm }) => {
  const [refundConfirmed, setRefundConfirmed] = useState(false);

  const [refundMethod, setRefundMethod] = useState(
    REFUND_METHOD.ORIGINAL_PAYMENT,
  );
  const [customerConsentConfirmed, setCustomerConsentConfirmed] =
    useState(false);

  const [note, setNote] = useState("");

  const [error, setError] = useState("");

  // Payment Method Validation

  const isCOD = order.paymentMethod === "COD";

  const isOnlinePayment = order.paymentMethod === "RAZORPAY";

  const isMock = isOnlinePayment && order.paymentProviderMode === "mock";

  const isTest = isOnlinePayment && order.paymentProviderMode === "test";

  const isSupported = isCOD || isTest;

  // Admin-selected refund method

  const isValidRefundMethod =
    Object.values(REFUND_METHOD).includes(refundMethod);

  const isWalletRefund = refundMethod === REFUND_METHOD.WALLET;

  // Backend-Driven Wallet Refund Eligibility

  const canRefundToWallet =
    (isCOD || isTest) &&
    order.refundOptions?.walletRefundEnabled === true &&
    order.refundOptions?.canProcessWalletRefund === true;

  const selectedTime = new Date(
    order.refundPreference?.selectedAt ?? "",
  ).getTime();
  const hasStoredConsent =
    order.refundPreference?.method === REFUND_METHOD.WALLET &&
    Number.isFinite(selectedTime) &&
    selectedTime <= Date.now();
  const needsConsent = isWalletRefund && !hasStoredConsent;
  const requiresNote = (isCOD && !isWalletRefund) || needsConsent;

  const isManualCODRefund = isCOD && !isWalletRefund;

  const requiresConfirmation = isCOD || isWalletRefund;

  const isRefundPending = order.paymentStatus === "refund_pending";

  // Payment Label

  const paymentLabel = isCOD
    ? "Cash on Delivery"
    : isMock
      ? "Mock Payment"
      : isTest
        ? "Razorpay Test Payment"
        : "Unknown provider";

  // Refund Button Label

  const refundLabel =
    !isSupported ||
    !isValidRefundMethod ||
    (isWalletRefund && !canRefundToWallet)
      ? "Refund Unavailable"
      : isWalletRefund
        ? "Refund to Wallet"
        : isCOD
          ? "Record Test Refund"
          : "Simulate Test Refund";

  // Handle Refund Submission

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (actionLoading) return;

    setError("");

    // Validate Refund Eligibility

    if (!isRefundPending) {
      setError("This order is not eligible for refund");
      return;
    }

    // Validate Payment Provider

    if (!isSupported) {
      setError(
        isMock
          ? "Legacy mock refunds are no longer supported."
          : "Unsupported or unknown payment provider",
      );

      return;
    }

    // Validate Customer Refund Preference

    if (!isValidRefundMethod) {
      setError("Invalid refund method");
      return;
    }

    // Validate Wallet Refund

    if (isWalletRefund && !canRefundToWallet) {
      setError("Wallet refund is currently unavailable");
      return;
    }

    // Validate Refund Note

    const normalizedNote = note.trim();

    if (normalizedNote.length > MAX_NOTE_LENGTH) {
      setError("Note cannot exceed 300 characters");
      return;
    }

    // Validate Refund Confirmation

    if (requiresConfirmation && !refundConfirmed) {
      setError(
        isManualCODRefund
          ? "Please confirm the simulated COD refund"
          : "Please confirm the simulated wallet refund",
      );

      return;
    }

    // Validate COD Refund Note

    if (isManualCODRefund && !normalizedNote) {
      setError("Please provide a refund confirmation note");
      return;
    }

    if (needsConsent && (!customerConsentConfirmed || !normalizedNote)) {
      setError("Actual customer consent and its reference are required");
      return;
    }

    // Submit Refund Request

    try {
      await onConfirm({
        refundConfirmed,
        refundMethod,
        customerConsentConfirmed,
        note: normalizedNote,
      });
    } catch (error) {
      setError(error.message || "Failed to process refund");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="refund-modal-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-neutral-100 shadow-2xl"
      >
        {/* Modal Header */}

        <div className="flex items-center justify-between gap-3 border-b border-neutral-800/80 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/50 p-3 text-emerald-400">
              <Wallet size={24} />
            </div>

            <div>
              <h2
                id="refund-modal-title"
                className="text-lg font-bold tracking-tight text-white"
              >
                Process Refund
              </h2>

              <p className="mt-1 text-xs font-medium text-neutral-400">
                Order #{order.orderId}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            disabled={actionLoading}
            onClick={onClose}
            className="cursor-pointer rounded-xl p-2 text-neutral-400 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Refund Form */}

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-5 overflow-y-auto px-6 py-5">
            {/* Refund Summary */}

            <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-950/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-neutral-400">Payment Method</span>

                <span className="text-right text-sm font-semibold text-white">
                  {paymentLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-neutral-400">Payment Status</span>

                <span className="rounded-lg border border-amber-700/50 bg-amber-950/50 px-2.5 py-1 text-xs font-semibold text-amber-300">
                  {isRefundPending ? "Refund Pending" : "Refund Unavailable"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-neutral-800/80 pt-4">
                <span className="text-sm font-semibold text-neutral-300">
                  Refund Amount
                </span>

                <span className="text-2xl font-bold text-emerald-400">
                  {formatCurrency(order.pricing?.totalAmount)}
                </span>
              </div>
            </div>

            {/* Admin Refund Method Selection */}
            {isSupported && (
              <fieldset className="space-y-3" disabled={actionLoading}>
                <legend className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Select Refund Method
                </legend>
                {[
                  {
                    value: REFUND_METHOD.ORIGINAL_PAYMENT,
                    label: isCOD ? "Manual Refund" : "Original Payment",
                    Icon: CreditCard,
                    disabled: false,
                  },
                  {
                    value: REFUND_METHOD.WALLET,
                    label: "Customer Wallet",
                    Icon: Wallet,
                    disabled: !canRefundToWallet,
                  },
                ].map(({ value, label, Icon, disabled }) => (
                  <label
                    key={value}
                    className={`flex items-center gap-3 rounded-xl border p-4 ${refundMethod === value ? "border-[#8B1D2C] bg-[#8B1D2C]/10" : "border-neutral-800"} ${disabled ? "opacity-50" : "cursor-pointer"}`}
                  >
                    <input
                      type="radio"
                      name="refund-method"
                      value={value}
                      checked={refundMethod === value}
                      disabled={disabled}
                      onChange={() => {
                        setRefundMethod(value);
                        setRefundConfirmed(false);
                        setCustomerConsentConfirmed(false);
                        setNote("");
                        setError("");
                      }}
                      className="accent-[#8B1D2C]"
                    />
                    <Icon size={20} />
                    <span className="text-sm font-semibold">
                      {label}
                      {disabled ? " (Unavailable)" : ""}
                    </span>
                  </label>
                ))}
              </fieldset>
            )}

            {needsConsent && (
              <label className="flex items-start gap-3 rounded-xl border border-neutral-800 p-4">
                <input
                  type="checkbox"
                  checked={customerConsentConfirmed}
                  disabled={actionLoading || !canRefundToWallet}
                  onChange={(event) => {
                    setCustomerConsentConfirmed(event.target.checked);
                    setError("");
                  }}
                  className="mt-1 accent-[#8B1D2C]"
                />
                <span className="text-sm">
                  Customer has explicitly agreed to this simulated wallet
                  refund. Record the actual consent reference below.
                </span>
              </label>
            )}

            {/* Refund Confirmation */}

            {requiresConfirmation && (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4 transition hover:border-neutral-700">
                <input
                  type="checkbox"
                  checked={refundConfirmed}
                  disabled={
                    actionLoading || (isWalletRefund && !canRefundToWallet)
                  }
                  onChange={(event) => {
                    setRefundConfirmed(event.target.checked);

                    setError("");
                  }}
                  className="mt-1 h-4 w-4 accent-[#8B1D2C]"
                />

                <div>
                  <p className="text-sm font-semibold text-white">
                    {isManualCODRefund
                      ? "Simulated COD Refund Confirmed"
                      : "Confirm Simulated Wallet Refund"}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                    {isManualCODRefund
                      ? "Confirm the simulated COD refund for this test order. No money is transferred."
                      : "Confirm that the refund amount should be credited to the customer's simulated wallet. No real money is transferred."}
                  </p>
                </div>
              </label>
            )}

            {/* Refund Note */}

            <div>
              <label
                htmlFor="refund-note"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-400"
              >
                {needsConsent
                  ? "Customer Consent Reference"
                  : isManualCODRefund
                    ? "Refund Confirmation Note"
                    : "Refund Note (Optional)"}

                {requiresNote && <span className="ml-1 text-red-400">*</span>}
              </label>

              <textarea
                id="refund-note"
                value={note}
                disabled={actionLoading}
                maxLength={MAX_NOTE_LENGTH}
                onChange={(event) => {
                  setNote(event.target.value);

                  setError("");
                }}
                rows={4}
                placeholder={
                  needsConsent
                    ? "Enter actual customer consent reference..."
                    : isManualCODRefund
                      ? "Enter simulated refund confirmation details..."
                      : "Enter an optional refund note..."
                }
                className="mt-2 w-full resize-none rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 text-sm text-neutral-100 outline-none transition placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/25 disabled:opacity-60"
              />

              <p className="mt-1.5 text-right text-xs font-medium text-neutral-500">
                {note.length}/{MAX_NOTE_LENGTH}
              </p>
            </div>

            {/* Refund Information */}

            <div className="flex items-start gap-2.5 rounded-xl border border-sky-800/50 bg-sky-950/35 p-3.5">
              <AlertCircle size={17} className="mt-0.5 shrink-0 text-sky-400" />

              <p className="text-xs leading-relaxed text-sky-200/90">
                {isMock
                  ? "Legacy mock refunds are no longer supported."
                  : !isSupported
                    ? "Payment provider is unavailable. Refresh the order before retrying."
                    : isManualCODRefund
                      ? "This records a simulated COD refund only. No money is transferred."
                      : isWalletRefund
                        ? canRefundToWallet
                          ? "The refund amount will be credited to the customer's simulated wallet. No real money is transferred."
                          : "Wallet refund is currently unavailable."
                        : "Only local refund simulation is supported. No refund is created in the Razorpay dashboard."}
              </p>
            </div>

            {/* Error Message */}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-800/60 bg-red-950/40 p-3.5"
              >
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0 text-red-400"
                />

                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}
          </div>

          {/* Modal Footer */}

          <div className="flex items-center justify-end gap-3 border-t border-neutral-800/80 bg-neutral-950/40 px-6 py-4">
            <button
              type="button"
              disabled={actionLoading}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-sm font-semibold text-neutral-200 transition hover:bg-neutral-700 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                actionLoading ||
                !isRefundPending ||
                !isSupported ||
                !isValidRefundMethod ||
                (isWalletRefund && !canRefundToWallet) ||
                (requiresConfirmation && !refundConfirmed) ||
                (requiresNote && !note.trim()) ||
                (needsConsent && !customerConsentConfirmed)
              }
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#8B1D2C]/25 transition hover:bg-[#A32335] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Wallet size={17} />

                  {refundLabel}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default RefundModal;
