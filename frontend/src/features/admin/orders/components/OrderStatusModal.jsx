import { useState } from "react";
import { createPortal } from "react-dom";

import { X, LoaderCircle, Truck, AlertCircle } from "lucide-react";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  formatStatusLabel,
} from "../constants/orderConstants.js";

const OrderStatusModal = ({
  order,
  allowedStatuses = [],
  actionLoading,
  onClose,
  onConfirm,
}) => {
  const [status, setStatus] = useState(allowedStatuses[0] || "");

  const [note, setNote] = useState("");

  const [paymentReceived, setPaymentReceived] = useState(false);

  const [error, setError] = useState("");

  const requiresPaymentConfirmation =
    order.paymentMethod === PAYMENT_METHOD.COD &&
    status === ORDER_STATUS.DELIVERED;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (actionLoading) return;

    setError("");

    if (!allowedStatuses.includes(status)) {
      setError("Please select a valid order status.");
      return;
    }

    if (requiresPaymentConfirmation && !paymentReceived) {
      setError("Please confirm that payment was received.");
      return;
    }

    try {
      await onConfirm({
        status,
        note: note.trim(),
        paymentReceived: requiresPaymentConfirmation && paymentReceived,
      });
    } catch (error) {
      setError(error.message || "Failed to update order status");
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-status-modal-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-neutral-100 shadow-2xl"
      >
        {/* Header */}

        <div className="flex shrink-0 items-center justify-between border-b border-neutral-800/80 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#8B1D2C]/30 bg-[#8B1D2C]/20 p-3 text-[#E5A8B0]">
              <Truck size={22} />
            </div>

            <div>
              <h2
                id="order-status-modal-title"
                className="text-lg font-bold tracking-tight text-white"
              >
                Update Order Status
              </h2>

              <p className="mt-1 text-xs font-medium text-neutral-400">
                Order #{order.orderId}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={actionLoading}
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-xl p-2 text-neutral-400 transition hover:bg-neutral-800 hover:text-white disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          {/* Scrollable Content */}

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {/* Current Status */}

            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950/70 p-4 text-sm">
              <span className="text-neutral-400">Current Status:</span>

              <span className="font-semibold text-white">
                {formatStatusLabel(order.orderStatus)}
              </span>
            </div>

            {/* Status */}

            <div>
              <label
                htmlFor="next-order-status"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-400"
              >
                New Status
              </label>

              <select
                id="next-order-status"
                value={status}
                disabled={actionLoading}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPaymentReceived(false);
                  setError("");
                }}
                className="h-11 w-full cursor-pointer rounded-xl border border-neutral-800 bg-neutral-950/80 px-3 text-sm font-medium text-neutral-100 outline-none transition focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {allowedStatuses.map((item) => (
                  <option
                    key={item}
                    value={item}
                    className="bg-neutral-900 text-neutral-100"
                  >
                    {formatStatusLabel(item)}
                  </option>
                ))}
              </select>
            </div>

            {/* Admin Note */}

            <div>
              <label
                htmlFor="order-status-note"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-400"
              >
                Note{" "}
                <span className="font-normal normal-case tracking-normal text-neutral-500">
                  (Optional)
                </span>
              </label>

              <textarea
                id="order-status-note"
                value={note}
                disabled={actionLoading}
                maxLength={500}
                rows={3}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add a note about this status update..."
                className="w-full resize-none rounded-xl border border-neutral-800 bg-neutral-950/80 p-3 text-sm leading-relaxed text-neutral-100 outline-none transition placeholder:text-neutral-500 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/25 disabled:opacity-60"
              />

              <p className="mt-1.5 text-right text-xs font-medium text-neutral-500">
                {note.length}/500
              </p>
            </div>

            {/* COD Payment Confirmation */}

            {requiresPaymentConfirmation && (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-800/50 bg-amber-950/35 p-4">
                <input
                  type="checkbox"
                  checked={paymentReceived}
                  disabled={actionLoading}
                  onChange={(event) => {
                    setPaymentReceived(event.target.checked);
                    setError("");
                  }}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#8B1D2C]"
                />

                <div>
                  <p className="text-sm font-semibold text-amber-300">
                    Confirm Payment Received
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
                    Confirm that the cash on delivery payment has been collected
                    before marking this order as delivered.
                  </p>
                </div>
              </label>
            )}

            {/* Error */}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-800/60 bg-red-950/40 p-3.5 text-sm text-red-300"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />

                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Footer Actions */}

          <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-neutral-800/80 bg-neutral-950/40 px-5 py-4 sm:px-6">
            <button
              type="button"
              disabled={actionLoading}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-neutral-700 bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-neutral-200 transition hover:bg-neutral-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                actionLoading ||
                !allowedStatuses.includes(status) ||
                (requiresPaymentConfirmation && !paymentReceived)
              }
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#8B1D2C]/25 transition hover:bg-[#A32335] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading && (
                <LoaderCircle size={16} className="animate-spin" />
              )}

              {actionLoading ? "Updating..." : "Confirm Update"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default OrderStatusModal;
