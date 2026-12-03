import { useRef } from "react";

import { X, Trash2, AlertTriangle, Loader2 } from "lucide-react";

const DeleteOfferModal = ({ offer, actionLoading, onClose, onConfirm }) => {
  const submittingRef = useRef(false);

  if (!offer) return null;

  // Handle delete confirmation

  const handleConfirm = async () => {
    if (actionLoading || submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    try {
      const success = await onConfirm(offer._id, offer.__v);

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
        aria-labelledby="delete-offer-title"
        aria-describedby="delete-offer-description"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl"
      >
        {/* Modal Header */}

        <div className="flex items-start justify-between p-6 pb-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-800/50 bg-red-950/50 text-red-400 shadow-inner">
            <Trash2 size={24} />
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
            id="delete-offer-title"
            className="text-lg font-bold tracking-tight text-white"
          >
            Delete Offer?
          </h2>

          <p
            id="delete-offer-description"
            className="mt-2 text-sm leading-relaxed text-neutral-400"
          >
            Are you sure you want to delete this promotional offer?
          </p>

          {/* Offer Details */}

          <div className="my-4 space-y-2.5 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Target Offer:
            </p>
            <h3 className="wrap-break-word font-bold text-white tracking-tight">
              {offer.name}
            </h3>

            <div className="flex items-center justify-between text-xs pt-1">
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
          </div>

          {/* Warning Message */}

          <div className="flex items-start gap-2.5 rounded-xl border border-red-800/50 bg-red-950/40 p-3.5 text-xs leading-relaxed text-red-300">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-red-400" />

            <p>
              This offer will be removed from the offer listing and will no
              longer be eligible for customer discounts.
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-900/40 transition-all hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {actionLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={16} />
                <span>Delete Offer</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteOfferModal;
