import { useRef } from "react";

import { X, Power, AlertCircle, Loader2 } from "lucide-react";

const OfferStatusModal = ({ offer, actionLoading, onClose, onConfirm }) => {
  const submittingRef = useRef(false);

  if (!offer) return null;

  const isDeactivating = offer.isActive;

  const actionLabel = isDeactivating ? "Deactivate Offer" : "Activate Offer";

  // Handle status confirmation

  const handleConfirm = async () => {
    if (actionLoading || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    try {
      const success = await onConfirm(offer._id, !offer.isActive, offer.__v);

      if (success) {
        onClose();
      }
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="offer-status-title"
        aria-describedby="offer-status-description"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl"
      >
        {/* Modal Header */}

        <div className="flex items-start justify-between p-6 pb-0">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-inner ${
              isDeactivating
                ? "border-amber-800/50 bg-amber-950/50 text-amber-400"
                : "border-emerald-800/50 bg-emerald-950/50 text-emerald-400"
            }`}
          >
            <Power size={24} />
          </div>

          <button
            type="button"
            aria-label="Close confirmation"
            disabled={actionLoading}
            onClick={onClose}
            className="rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}

        <div className="p-6">
          <h2
            id="offer-status-title"
            className="text-lg font-bold tracking-tight text-white"
          >
            {actionLabel}?
          </h2>

          <p
            id="offer-status-description"
            className="mt-2 text-sm leading-relaxed text-neutral-400"
          >
            Are you sure you want to{" "}
            {isDeactivating ? "deactivate" : "activate"} this offer?
          </p>

          {/* Offer Details */}

          <div className="my-4 space-y-2.5 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4">
            <h3 className="wrap-break-word font-bold text-white tracking-tight">
              {offer.name}
            </h3>

            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">Offer Type</span>

              <span className="capitalize font-semibold text-neutral-200">
                {offer.offerType}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">Discount</span>

              <span className="font-bold text-emerald-400">
                {offer.discountPercentage}%
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400">Current Setting</span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  offer.isActive
                    ? "border-emerald-800/50 bg-emerald-950/60 text-emerald-400"
                    : "border-neutral-700/60 bg-neutral-800/70 text-neutral-400"
                }`}
              >
                {offer.isActive ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>

          {/* Information Message */}

          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
              isDeactivating
                ? "border-amber-800/50 bg-amber-950/40 text-amber-300"
                : "border-emerald-800/50 bg-emerald-950/40 text-emerald-300"
            }`}
          >
            <AlertCircle
              size={15}
              className={`mt-0.5 shrink-0 ${
                isDeactivating ? "text-amber-400" : "text-emerald-400"
              }`}
            />

            <p>
              {isDeactivating
                ? "This offer will no longer be eligible for customer discounts."
                : "This offer will be eligible for customer discounts during its scheduled period."}
            </p>
          </div>
        </div>

        {/* Modal Footer */}

        <div className="flex items-center justify-end gap-3 border-t border-neutral-800/80 bg-neutral-950/40 px-6 py-4">
          <button
            type="button"
            autoFocus
            disabled={actionLoading}
            onClick={onClose}
            className="rounded-xl border border-neutral-800 bg-neutral-950/70 px-5 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800/80 hover:text-white disabled:opacity-40 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={handleConfirm}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${
              isDeactivating
                ? "bg-amber-600 shadow-amber-900/40 hover:bg-amber-500"
                : "bg-emerald-600 shadow-emerald-900/40 hover:bg-emerald-500"
            }`}
          >
            {actionLoading && <Loader2 size={16} className="animate-spin" />}

            <span>{actionLoading ? "Updating..." : actionLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfferStatusModal;
