import { useState, useEffect, useRef } from "react";

import { RotateCcw, X, Info, LoaderCircle, Wallet } from "lucide-react";

import RefundMethodSelector from "../RefundMethodSelector";

import {
  RETURN_REASONS,
  MAX_RETURN_REASON_LENGTH,
} from "../../constants/returnConstants";

const REFUND_METHOD = Object.freeze({
  ORIGINAL_PAYMENT: "original_payment",
  WALLET: "wallet",
});

const ReturnOrderModal = ({
  isOpen,
  onClose,
  onConfirm,
  requesting = false,
  error = "",
  canSelectWalletRefund = false,
  isWalletOrder = false,
}) => {
  const dialogRef = useRef(null);

  const [selectedReason, setSelectedReason] = useState("");

  const [customReason, setCustomReason] = useState("");

  const [refundMethod, setRefundMethod] = useState(
    REFUND_METHOD.ORIGINAL_PAYMENT,
  );

  // Manage Native Dialog

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!isOpen && dialog.open) {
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
    if (isWalletOrder || !canSelectWalletRefund) {
      setRefundMethod(REFUND_METHOD.ORIGINAL_PAYMENT);
    }
  }, [isWalletOrder, canSelectWalletRefund]);

  // Determine Final Return Reason

  const finalReason =
    selectedReason === "Other" ? customReason.trim() : selectedReason;

  // Determine Final Refund Method

  const selectedRefundMethod = isWalletOrder
    ? REFUND_METHOD.WALLET
    : refundMethod;

  // Validate Reason

  const isValidReason =
    finalReason.length > 0 && finalReason.length <= MAX_RETURN_REASON_LENGTH;

  // Validate Refund Method

  const isValidRefundMethod =
    isWalletOrder ||
    selectedRefundMethod === REFUND_METHOD.ORIGINAL_PAYMENT ||
    (selectedRefundMethod === REFUND_METHOD.WALLET && canSelectWalletRefund);

  // Close Modal

  const handleClose = () => {
    if (requesting) return;

    onClose();
  };

  // Handle Escape Key

  const handleCancel = (event) => {
    event.preventDefault();

    handleClose();
  };

  // Submit Return Request

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (requesting || !isValidReason || !isValidRefundMethod) {
      return;
    }

    await onConfirm(finalReason, selectedRefundMethod);
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="return-modal-title"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit}>
        {/* Modal Header */}

        <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <RotateCcw size={22} />
            </div>

            <div>
              <h2
                id="return-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                Request Return
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Please select a reason for returning your order.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={requesting}
            aria-label="Close return modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}

        <div className="max-h-[55vh] space-y-5 overflow-y-auto p-5">
          <fieldset disabled={requesting} className="space-y-2">
            <legend className="mb-3 text-sm font-semibold text-slate-800">
              Reason for return
            </legend>

            {RETURN_REASONS.map((reason) => (
              <label
                key={reason}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                  selectedReason === reason
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="returnReason"
                  value={reason}
                  checked={selectedReason === reason}
                  onChange={() => setSelectedReason(reason)}
                  className="h-4 w-4 shrink-0 accent-blue-600"
                />

                <span className="text-sm font-medium text-slate-700">
                  {reason}
                </span>
              </label>
            ))}

            {/* Custom Reason */}

            {selectedReason === "Other" && (
              <div className="space-y-2 pt-2">
                <label
                  htmlFor="custom-return-reason"
                  className="text-sm font-medium text-slate-700"
                >
                  Describe your reason
                </label>

                <textarea
                  id="custom-return-reason"
                  value={customReason}
                  onChange={(event) => setCustomReason(event.target.value)}
                  maxLength={MAX_RETURN_REASON_LENGTH}
                  placeholder="Tell us why you want to return this order..."
                  rows={4}
                  className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="text-right text-xs text-slate-500">
                  {customReason.length}/{MAX_RETURN_REASON_LENGTH}
                </p>
              </div>
            )}
          </fieldset>

          {/* Refund Method */}

          <div className="border-t border-slate-200 pt-4">
            {isWalletOrder ? (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Refund method
                </h3>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <Wallet size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-900">
                          CAMP NOU Wallet
                        </h4>

                        <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                          Automatic
                        </span>
                      </div>

                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        Your order amount will be credited back to your wallet
                        as simulated store credits after the return is
                        completed.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <RefundMethodSelector
                value={refundMethod}
                onChange={setRefundMethod}
                canSelectWalletRefund={canSelectWalletRefund}
                disabled={requesting}
              />
            )}
          </div>

          {/* Return Information */}

          <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
            <Info size={18} className="mt-0.5 shrink-0 text-blue-600" />

            <p className="text-xs leading-relaxed text-blue-800">
              {isWalletOrder ? (
                <>
                  Your return request will be reviewed before approval. Your
                  simulated wallet refund will be processed automatically once
                  the returned product is received and the return is completed.
                </>
              ) : (
                <>
                  Your return request will be reviewed before approval. Refund
                  processing will begin only after the return is approved and
                  completed, using your selected refund method.
                  {selectedRefundMethod === REFUND_METHOD.WALLET &&
                    " Wallet refunds are simulated store credits."}
                </>
              )}
            </p>
          </div>

          {/* Error Message */}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        {/* Modal Footer */}

        <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 p-5">
          <button
            type="button"
            autoFocus
            onClick={handleClose}
            disabled={requesting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={requesting || !isValidReason || !isValidRefundMethod}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {requesting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Request"
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default ReturnOrderModal;
