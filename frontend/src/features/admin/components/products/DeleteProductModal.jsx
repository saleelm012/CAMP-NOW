import { useRef } from "react";
import { Trash2, X, Loader2 } from "lucide-react";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-product-title"
        aria-describedby="delete-product-description"
        className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
            <Trash2 size={24} />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <h2
          id="delete-product-title"
          className="text-xl font-semibold text-white"
        >
          Delete Product?
        </h2>

        <p
          id="delete-product-description"
          className="mt-2 text-sm text-neutral-400"
        >
          Are you sure you want to delete this product?
        </p>

        <div className="my-5 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
          <p className="font-medium text-white">{product.name}</p>

          <p className="mt-1 text-sm text-neutral-400">
            ₹{product.price.toLocaleString("en-IN")}
            {" · "}
            {product.totalStock} units in stock
          </p>
        </div>

        <p className="text-sm leading-relaxed text-neutral-400">
          This product will be removed from the active product listing and
          hidden from customers. You can restore it later from the Deleted
          Products tab.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            disabled={actionLoading}
            className="flex-1 rounded-lg border border-neutral-700 px-4 py-3 text-sm font-medium text-neutral-300 hover:bg-neutral-800 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={actionLoading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-3 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
          >
            {actionLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Product"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteProductModal;
