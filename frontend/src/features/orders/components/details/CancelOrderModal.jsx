import { useState, useEffect, useRef } from "react";

import { PackageX, X, Info, LoaderCircle, Wallet } from "lucide-react";

import RefundMethodSelector from "../RefundMethodSelector";

import {
  CANCELLATION_REASONS,
  MAX_CANCELLATION_REASON_LENGTH,
} from "../../constants/cancellationConstants";

const REFUND_METHOD = Object.freeze({
  ORIGINAL_PAYMENT: "original_payment",
  WALLET: "wallet",
});

const CancelOrderModal = ({
  isOpen,
  onClose,
  onConfirm,
  cancelling = false,
  error = "",
  requiresRefund = false,
  canSelectWalletRefund = false,
  isWalletOrder = false,
}) => {
  const dialogRef = useRef(null);

  const [selectedReason, setSelectedReason] = useState("");

  const [customReason, setCustomReason] = useState("");

  const [refundMethod, setRefundMethod] = useState(
    REFUND_METHOD.ORIGINAL_PAYMENT,
  );

  // Manage Modal Visibility

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Reset Form When Modal Closes

  useEffect(() => {
    if (!isOpen) {
      setSelectedReason("");
      setCustomReason("");
      setRefundMethod(REFUND_METHOD.ORIGINAL_PAYMENT);
    }
  }, [isOpen]);

  // Reset Wallet Selection When Eligibility Changes

  useEffect(() => {
    if (isWalletOrder || !requiresRefund || !canSelectWalletRefund) {
      setRefundMethod(REFUND_METHOD.ORIGINAL_PAYMENT);
    }
  }, [isWalletOrder, requiresRefund, canSelectWalletRefund]);

  // Determine Final Cancellation Reason

  const finalReason =
    selectedReason === "Other" ? customReason.trim() : selectedReason;

  const isValidReason =
    finalReason.length > 0 &&
    finalReason.length <= MAX_CANCELLATION_REASON_LENGTH;

  // Determine Refund Method

  const selectedRefundMethod = isWalletOrder
    ? REFUND_METHOD.WALLET
    : requiresRefund
      ? refundMethod
      : undefined;

  // Validate Refund Method

  const isValidRefundMethod =
    isWalletOrder ||
    !requiresRefund ||
    refundMethod === REFUND_METHOD.ORIGINAL_PAYMENT ||
    (refundMethod === REFUND_METHOD.WALLET && canSelectWalletRefund);

  // Handle Modal Close

  const handleClose = () => {
    if (cancelling) return;

    onClose();
  };

  // Handle Escape Key

  const handleDialogCancel = (event) => {
    event.preventDefault();

    handleClose();
  };

  // Handle Form Submission

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (cancelling || !isValidReason || !isValidRefundMethod) {
      return;
    }

    await onConfirm(finalReason, selectedRefundMethod);
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleDialogCancel}
      aria-labelledby="cancel-order-title"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit}>
        {/* Modal Header */}

        <div className="flex items-start gap-3 border-b border-slate-200 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <PackageX size={23} />
          </div>

          <div className="flex-1">
            <h2
              id="cancel-order-title"
              className="text-lg font-semibold text-slate-900"
            >
              Cancel Order
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Please select a reason for cancellation.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={cancelling}
            aria-label="Close cancellation modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cancellation Reasons */}

        <div className="max-h-[55vh] space-y-4 overflow-y-auto p-5">
          <fieldset disabled={cancelling}>
            <legend className="mb-3 text-sm font-semibold text-slate-800">
              Why are you cancelling this order?
            </legend>

            <div className="space-y-2">
              {CANCELLATION_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 text-sm transition ${
                    selectedReason === reason
                      ? "border-red-300 bg-red-50 text-slate-900"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="cancellationReason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="h-4 w-4 accent-red-600"
                  />

                  <span>{reason}</span>
                </label>
              ))}
            </div>

            {/* Custom Cancellation Reason */}

            {selectedReason === "Other" && (
              <div className="mt-4">
                <label
                  htmlFor="custom-cancellation-reason"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Cancellation reason
                </label>

                <textarea
                  id="custom-cancellation-reason"
                  value={customReason}
                  onChange={(event) => setCustomReason(event.target.value)}
                  maxLength={MAX_CANCELLATION_REASON_LENGTH}
                  rows={3}
                  placeholder="Enter your cancellation reason"
                  className="w-full resize-none rounded-lg border border-slate-300 p-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {customReason.length}/{MAX_CANCELLATION_REASON_LENGTH}
                </p>
              </div>
            )}
          </fieldset>

          {/* Refund Method Selection */}

          {requiresRefund && !isWalletOrder && (
            <div className="border-t border-slate-200 pt-4">
              <RefundMethodSelector
                value={refundMethod}
                onChange={setRefundMethod}
                canSelectWalletRefund={canSelectWalletRefund}
                disabled={cancelling}
              />
            </div>
          )}

          {/* Automatic Wallet Refund Information */}

          {isWalletOrder && (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-800">
                Refund Method
              </h3>

              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-600">
                  <Wallet size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-emerald-900">
                      CAMP NOU Wallet
                    </p>

                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                      Automatic
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                    The full order amount will be credited back to your
                    simulated wallet balance upon successful cancellation.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cancellation Information */}

          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
            <Info size={17} className="mt-0.5 shrink-0" />

            <p>
              Once cancelled, this order cannot be restored.
              {isWalletOrder
                ? " Your simulated wallet refund will be processed automatically."
                : requiresRefund
                  ? " A simulated refund request will be initiated using your selected refund method."
                  : ""}
            </p>
          </div>

          {/* Cancellation Error */}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        {/* Modal Actions */}

        <div className="flex gap-3 border-t border-slate-200 p-5">
          <button
            type="button"
            onClick={handleClose}
            disabled={cancelling}
            autoFocus
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Keep Order
          </button>

          <button
            type="submit"
            disabled={cancelling || !isValidReason || !isValidRefundMethod}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelling ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Cancelling...
              </>
            ) : (
              "Cancel Order"
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default CancelOrderModal;
