import { useState } from "react";
import { createPortal } from "react-dom";

import { X, PackageCheck, Loader2, AlertCircle, Wallet } from "lucide-react";

import { formatCurrency } from "../utils/orderFormatters.js";

const MAX_NOTE_LENGTH = 500;

const ReturnCompletionModal = ({
  order,
  actionLoading,
  onClose,
  onConfirm,
}) => {
  const [productReceived, setProductReceived] = useState(false);

  const [stockOption, setStockOption] = useState("");

  const [note, setNote] = useState("");

  const [error, setError] = useState("");

  const isWalletOrder = order.paymentMethod === "WALLET";

  // Handle Return Completion

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (actionLoading) return;

    setError("");

    if (!productReceived) {
      setError("Please confirm that the product has been received");
      return;
    }

    if (!["restore", "do_not_restore"].includes(stockOption)) {
      setError("Please select a stock restoration option");
      return;
    }

    const restoreStock = stockOption === "restore";

    const normalizedNote = note.trim();

    if (normalizedNote.length > MAX_NOTE_LENGTH) {
      setError("Note cannot exceed 500 characters");
      return;
    }

    if (!restoreStock && !normalizedNote) {
      setError("Please provide a reason for not restoring stock");
      return;
    }

    try {
      await onConfirm({
        productReceived,
        restoreStock,
        note: normalizedNote,
      });
    } catch (error) {
      setError(error.message || "Failed to complete return request");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="return-completion-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-neutral-100 shadow-2xl"
      >
        {/* Modal Header */}

        <div className="flex items-center justify-between gap-3 border-b border-neutral-800/80 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/50 p-3 text-emerald-400">
              <PackageCheck size={24} />
            </div>

            <div>
              <h2
                id="return-completion-title"
                className="text-lg font-bold tracking-tight text-white"
              >
                Complete Return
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

        {/* Modal Form */}

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-5 overflow-y-auto px-6 py-5">
            {/* Customer Return Reason */}

            <div className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Customer Return Reason
              </p>

              <p className="mt-2 break-words text-sm leading-relaxed text-neutral-200">
                {order.returnRequest?.reason || "No reason provided"}
              </p>
            </div>

            {/* Product Received Confirmation */}

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4 transition hover:border-neutral-700">
              <input
                type="checkbox"
                checked={productReceived}
                disabled={actionLoading}
                onChange={(event) => {
                  setProductReceived(event.target.checked);
                  setError("");
                }}
                className="mt-1 h-4 w-4 accent-[#8B1D2C]"
              />

              <div>
                <p className="text-sm font-semibold text-white">
                  Returned Products Received
                </p>

                <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                  Confirm that all products included in this order have been
                  received and inspected.
                </p>
              </div>
            </label>

            {/* Stock Restoration Options */}

            <fieldset disabled={actionLoading}>
              <legend className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Stock Restoration
                <span className="ml-1 text-red-400">*</span>
              </legend>

              <div className="space-y-3">
                {/* Restore Stock */}

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    stockOption === "restore"
                      ? "border-emerald-700/60 bg-emerald-950/35"
                      : "border-neutral-800 bg-neutral-950/60 hover:border-neutral-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="stockOption"
                    value="restore"
                    checked={stockOption === "restore"}
                    onChange={(event) => {
                      setStockOption(event.target.value);
                      setError("");
                    }}
                    className="mt-1 h-4 w-4 accent-emerald-500"
                  />

                  <div>
                    <p className="text-sm font-semibold text-white">
                      Restore Stock
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                      All returned products are in sellable condition. Add them
                      back to inventory.
                    </p>
                  </div>
                </label>

                {/* Do Not Restore Stock */}

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    stockOption === "do_not_restore"
                      ? "border-amber-700/60 bg-amber-950/35"
                      : "border-neutral-800 bg-neutral-950/60 hover:border-neutral-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="stockOption"
                    value="do_not_restore"
                    checked={stockOption === "do_not_restore"}
                    onChange={(event) => {
                      setStockOption(event.target.value);
                      setError("");
                    }}
                    className="mt-1 h-4 w-4 accent-[#8B1D2C]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-white">
                      Do Not Restore Stock
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                      Returned products are damaged or unsuitable for resale. Do
                      not add them back to inventory.
                    </p>
                  </div>
                </label>
              </div>
            </fieldset>

            {/* Completion Note */}

            <div>
              <label
                htmlFor="return-completion-note"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-400"
              >
                {stockOption === "do_not_restore"
                  ? "Reason for Not Restoring Stock"
                  : "Completion Note (Optional)"}

                {stockOption === "do_not_restore" && (
                  <span className="ml-1 text-red-400">*</span>
                )}
              </label>

              <textarea
                id="return-completion-note"
                value={note}
                disabled={actionLoading}
                maxLength={MAX_NOTE_LENGTH}
                onChange={(event) => {
                  setNote(event.target.value);
                  setError("");
                }}
                rows={3}
                placeholder="Enter return completion details..."
                className="mt-2 w-full resize-none rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 text-sm text-neutral-100 outline-none transition placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/25 disabled:opacity-60"
              />

              <p className="mt-1.5 text-right text-xs font-medium text-neutral-500">
                {note.length}/{MAX_NOTE_LENGTH}
              </p>
            </div>

            {/* Refund Information */}

            {isWalletOrder ? (
              <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/35 p-4">
                <div className="flex items-start gap-3">
                  <Wallet
                    size={20}
                    className="mt-0.5 shrink-0 text-emerald-400"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-emerald-300">
                      Automatic Wallet Refund
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                      Completing this return will automatically credit the full
                      order amount to the customer's CAMP NOU Wallet as
                      simulated store credits.
                    </p>
                    <p className="mt-3 text-sm font-semibold text-emerald-300">
                      Refund amount:{" "}
                      {formatCurrency(order.pricing?.totalAmount)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-800/50 bg-amber-950/35 p-3.5">
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0 text-amber-400"
                />

                <p className="text-xs leading-relaxed text-amber-200/90">
                  Completing this return will mark the order as returned and
                  move the payment to Refund Pending. No refund is issued at
                  this step.
                </p>
              </div>
            )}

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
              disabled={actionLoading || !productReceived || !stockOption}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#8B1D2C]/25 transition hover:bg-[#A32335] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <PackageCheck size={17} />

                  {isWalletOrder
                    ? "Complete Return & Refund"
                    : "Complete Return"}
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

export default ReturnCompletionModal;
