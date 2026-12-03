import { useRef } from "react";
import { Trash2, X, Loader2, AlertTriangle } from "lucide-react";

const DeleteProductModal = ({ product, actionLoading, onClose, onConfirm }) => {
  const submittingRef = useRef(false);

  const handleDelete = async () => {
    if (actionLoading || submittingRef.current) return;

    submittingRef.current = true;

    try {
      const success = await onConfirm(product._id);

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
        aria-labelledby="delete-product-title"
        aria-describedby="delete-product-description"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl"
      >
        <div className="flex items-start justify-between p-6 pb-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-800/50 bg-red-950/50 text-red-400 shadow-inner">
            <Trash2 size={24} />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            aria-label="Close dialog"
            className="rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white disabled:opacity-50 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          <h2
            id="delete-product-title"
            className="text-lg font-bold tracking-tight text-white"
          >
            Delete Product?
          </h2>

          <p
            id="delete-product-description"
            className="mt-2 text-sm leading-relaxed text-neutral-400"
          >
            Are you sure you want to delete this product?
          </p>

          <div className="my-4 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Target Product:
            </p>
            <p className="font-bold text-white tracking-tight">{product.name}</p>

            <p className="mt-1 text-xs text-neutral-400">
              ₹{product.price.toLocaleString("en-IN")}
              {" · "}
              {product.totalStock} units in stock
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-red-800/50 bg-red-950/40 p-3.5 text-xs leading-relaxed text-red-300">
            <AlertTriangle size={15} className="mt-0.5 shrink-0 text-red-400" />
            <p>
              This product will be removed from the active product listing and
              hidden from customers. You can restore it later from the Deleted
              Products tab.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-neutral-800/80 bg-neutral-950/40 px-6 py-4">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            disabled={actionLoading}
            className="rounded-xl border border-neutral-800 bg-neutral-950/70 px-5 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800/80 hover:text-white disabled:opacity-40 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={actionLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-900/40 transition-all hover:bg-red-500 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {actionLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={16} />
                <span>Delete Product</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteProductModal;
