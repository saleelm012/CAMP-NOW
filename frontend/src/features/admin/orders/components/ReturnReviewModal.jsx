
import { useState } from "react";
import { createPortal } from "react-dom";

import {
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

const MAX_NOTE_LENGTH = 500;

const ReturnReviewModal = ({
  order,
  status,
  actionLoading,
  onClose,
  onConfirm,
}) => {
  const [adminNote, setAdminNote] = useState("");

  const [error, setError] = useState("");

  const isReject = status === "rejected";

  const StatusIcon = isReject ? XCircle : CheckCircle2;

  // Handle Form Submission

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (actionLoading) return;

    setError("");

    const normalizedNote = adminNote.trim();

    if (normalizedNote.length > MAX_NOTE_LENGTH) {
      setError("Note cannot exceed 500 characters");

      return;
    }

    if (isReject && !normalizedNote) {
      setError("Please provide a rejection reason");

      return;
    }

    try {
      await onConfirm({
        status,
        adminNote: normalizedNote,
      });
    } catch (error) {
      setError(
        error.message || "Failed to review return request",
      );
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="return-review-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-neutral-100 shadow-2xl"
      >
        {/* Modal Header */}

        <div className="flex items-center justify-between gap-3 border-b border-neutral-800/80 px-6 py-5">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl border p-3 ${
                isReject
                  ? "border-red-800/50 bg-red-950/50 text-red-400"
                  : "border-emerald-800/50 bg-emerald-950/50 text-emerald-400"
              }`}
            >
              <StatusIcon size={24} />
            </div>

            <div>
              <h2
                id="return-review-title"
                className="text-lg font-bold tracking-tight text-white"
              >
                {isReject
                  ? "Reject Return Request"
                  : "Approve Return Request"}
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

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-5 overflow-y-auto px-6 py-5">
            {/* Customer Return Reason */}

            <div className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Customer Return Reason
              </p>

              <p className="mt-2 break-words text-sm leading-relaxed text-neutral-200">
                {order.returnRequest?.reason ||
                  "No reason provided"}
              </p>
            </div>

            {/* Review Note */}

            <div>
              <label
                htmlFor="admin-return-note"
                className="text-xs font-semibold uppercase tracking-wider text-neutral-400"
              >
                {isReject
                  ? "Rejection Reason"
                  : "Approval Note (Optional)"}

                {isReject && (
                  <span className="ml-1 text-red-400">*</span>
                )}
              </label>

              <textarea
                id="admin-return-note"
                value={adminNote}
                disabled={actionLoading}
                maxLength={MAX_NOTE_LENGTH}
                onChange={(event) => {
                  setAdminNote(event.target.value);

                  setError("");
                }}
                rows={4}
                placeholder={
                  isReject
                    ? "Enter the reason for rejecting this return..."
                    : "Enter an optional approval note..."
                }
                className="mt-2 w-full resize-none rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 text-sm text-neutral-100 outline-none transition placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/25 disabled:opacity-60"
              />

              <p className="mt-1.5 text-right text-xs font-medium text-neutral-500">
                {adminNote.length}/{MAX_NOTE_LENGTH}
              </p>
            </div>

            {/* Customer Visibility Information */}

            <div className="flex items-start gap-2.5 rounded-xl border border-sky-800/50 bg-sky-950/35 p-3.5">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0 text-sky-400"
              />

              <p className="text-xs leading-relaxed text-sky-200/90">
                This note will be visible to the customer.
                Approval does not complete the return or
                process a refund.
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

                <p className="text-sm text-red-300">
                  {error}
                </p>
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
              disabled={actionLoading}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isReject
                  ? "bg-red-600 shadow-red-950/40 hover:bg-red-700"
                  : "bg-emerald-600 shadow-emerald-950/40 hover:bg-emerald-700"
              }`}
            >
              {actionLoading ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />

                  Processing...
                </>
              ) : isReject ? (
                "Reject Return"
              ) : (
                "Approve Return"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default ReturnReviewModal;
