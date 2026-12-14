import { useState, useEffect, useRef } from "react";

import { PackageX, X, Info, LoaderCircle } from "lucide-react";

import {
  CANCELLATION_REASONS,
  MAX_CANCELLATION_REASON_LENGTH,
} from "../../constants/cancellationConstants";

const CancelOrderModal = ({
  isOpen,
  onClose,
  onConfirm,
  cancelling = false,
  error = "",
}) => {
  const dialogRef = useRef(null);

  const [selectedReason, setSelectedReason] = useState("");

  const [customReason, setCustomReason] = useState("");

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
    }
  }, [isOpen]);

  // Determine Final Cancellation Reason

  const finalReason =
    selectedReason === "Other" ? customReason.trim() : selectedReason;

  const isValidReason =
    finalReason.length > 0 &&
    finalReason.length <= MAX_CANCELLATION_REASON_LENGTH;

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

    if (cancelling || !isValidReason) return;

    await onConfirm(finalReason);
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

          {/* Cancellation Information */}

          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
            <Info size={17} className="mt-0.5 shrink-0" />

            <p>
              Once cancelled, this order cannot be restored. For prepaid orders,
              a refund request will be initiated.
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
            disabled={cancelling || !isValidReason}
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
