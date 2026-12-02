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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-offer-title"
        aria-describedby="delete-offer-description"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl"
      >
        {/* Modal Header */}

        <div className="flex items-center gap-4 border-b border-neutral-800 p-6">
          <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
            <Trash2 size={24} />
          </div>

          <div className="flex-1">
            <h2
              id="delete-offer-title"
              className="text-lg font-semibold text-white"
            >
              Delete Offer?
            </h2>

            <p className="mt-1 text-xs text-neutral-500">
              Confirm offer deletion
            </p>
          </div>

          <button
            type="button"
            aria-label="Close confirmation"
            disabled={actionLoading}
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-800 hover:text-white disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}

        <div className="space-y-5 p-6">
          <p
            id="delete-offer-description"
            className="text-sm leading-relaxed text-neutral-400"
          >
            Are you sure you want to delete this offer?
          </p>

          {/* Offer Details */}

          <div className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
            <h3 className="break-words font-medium text-white">{offer.name}</h3>

            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">Offer Type</span>

              <span className="capitalize text-neutral-300">
                {offer.offerType}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">Discount</span>

              <span className="font-semibold text-green-400">
                {offer.discountPercentage}%
              </span>
            </div>
          </div>

          {/* Warning Message */}

          <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-red-400">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />

            <p className="text-xs leading-relaxed">
              This offer will be removed from the offer listing and will no
              longer be eligible for customer discounts.
            </p>
          </div>
        </div>

        {/* Modal Footer */}

        <div className="flex items-center justify-end gap-3 border-t border-neutral-800 p-5">
          <button
            type="button"
            autoFocus
            disabled={actionLoading}
            onClick={onClose}
            className="rounded-lg border border-neutral-700 px-4 py-2.5 text-sm font-medium text-neutral-300 transition hover:bg-neutral-800 disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={actionLoading}
            onClick={handleConfirm}
            className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoading && <Loader2 size={16} className="animate-spin" />}

            {actionLoading ? "Deleting..." : "Delete Offer"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteOfferModal;
