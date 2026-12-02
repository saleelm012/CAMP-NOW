import { useRef } from "react";
import { RotateCcw, X, Loader2 } from "lucide-react";

const RestoreProductModal = ({
    product,
    actionLoading,
    onClose,
    onConfirm
}) => {

    const submittingRef = useRef(false);

    const handleConfirm = async () => {

        if (submittingRef.current || actionLoading) return;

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
                aria-labelledby="restore-product-title"
                aria-describedby="restore-product-description"
                className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl"
            >

                <div className="flex items-start justify-between">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                        <RotateCcw size={24} />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={actionLoading}
                        aria-label="Close confirmation"
                        className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>

                </div>

                <h2
                    id="restore-product-title"
                    className="mt-5 text-xl font-semibold text-white"
                >
                    Restore Product
                </h2>

                <p
                    id="restore-product-description"
                    className="mt-2 text-sm leading-relaxed text-neutral-400"
                >
                    Are you sure you want to restore this product?
                </p>

                <div className="mt-5 rounded-xl border border-neutral-800 bg-neutral-900 p-4">

                    <h3 className="font-medium text-white">
                        {product.name}
                    </h3>

                    <div className="mt-2 flex items-center gap-4 text-sm text-neutral-400">

                        <span>
                            ₹{product.price.toLocaleString("en-IN")}
                        </span>

                        <span>
                            Stock: {product.totalStock}
                        </span>

                    </div>

                </div>

                <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">

                    <p className="text-sm leading-relaxed text-amber-400">
                        This product will be restored as unpublished.
                        You must publish it manually before it becomes
                        available to customers.
                    </p>

                </div>

                <div className="mt-6 flex justify-end gap-3">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={actionLoading}
                        autoFocus
                        className="rounded-lg border border-neutral-700 px-4 py-2.5 text-sm font-medium text-neutral-300 transition hover:bg-neutral-800 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={actionLoading}
                        className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
                    >

                        {actionLoading ? (
                            <>
                                <Loader2
                                    size={17}
                                    className="animate-spin"
                                />
                                Restoring...
                            </>
                        ) : (
                            <>
                                <RotateCcw size={17} />
                                Restore Product
                            </>
                        )}

                    </button>

                </div>

            </div>

        </div>
    );
};

export default RestoreProductModal;