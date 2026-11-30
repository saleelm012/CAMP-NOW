import { useRef } from "react";
import { AlertTriangle, X, Loader2, Trash2 } from "lucide-react";

const DeleteCategoryModal = ({
    category,
    actionLoading,
    onClose,
    onConfirm
}) => {

    const submitting = useRef(false);

    const handleDelete = async () => {

        if (actionLoading || submitting.current) return;

        submitting.current = true;

        try {

            const success = await onConfirm(category._id);

            if (success) {
                onClose();
            }

        } finally {
            submitting.current = false;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">

            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-category-title"
                aria-describedby="delete-category-description"
                className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden"
            >

                {/* Header */}
                <div className="flex justify-between items-start p-6 pb-0">

                    <div className="w-12 h-12 rounded-2xl bg-red-950/50 border border-red-800/50 flex items-center justify-center text-red-400 shadow-inner">
                        <AlertTriangle
                            size={24}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={actionLoading}
                        aria-label="Close modal"
                        className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                        <X size={18} />
                    </button>

                </div>


                {/* Content */}
                <div className="p-6">

                    <h2
                        id="delete-category-title"
                        className="text-lg font-bold text-white tracking-tight"
                    >
                        Delete Category
                    </h2>

                    <p
                        id="delete-category-description"
                        className="text-sm text-neutral-400 mt-2 leading-relaxed"
                    >
                        Are you sure you want to delete this category? This category will no longer be available in the store catalog.
                    </p>

                    {/* Target Details Card */}
                    <div className="bg-neutral-950/60 border border-neutral-800/80 rounded-xl p-4 my-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
                            Target Category:
                        </p>
                        <p className="text-base font-bold text-white tracking-tight">
                            {category.name}
                        </p>
                        {category.description && (
                            <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                                {category.description}
                            </p>
                        )}
                    </div>

                    <div className="p-3.5 bg-red-950/40 border border-red-800/50 rounded-xl text-xs text-red-300 leading-relaxed flex items-start gap-2.5">
                        <AlertTriangle size={15} className="shrink-0 text-red-400 mt-0.5" />
                        <span>This category cannot be restored from the current admin panel.</span>
                    </div>

                </div>


                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-800/80 bg-neutral-950/40">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={actionLoading}
                        autoFocus
                        className="px-5 py-2.5 rounded-xl border border-neutral-800 bg-neutral-950/70 text-sm font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800/80 disabled:opacity-40 transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={actionLoading}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-sm font-bold text-white shadow-md shadow-red-900/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                        {actionLoading ? (
                            <Loader2 size={16} className="animate-spin" />
                        ) : (
                            <Trash2 size={16} />
                        )}
                        <span>
                            {actionLoading
                                ? "Deleting..."
                                : "Delete Category"}
                        </span>
                    </button>

                </div>

            </div>

        </div>
    );
};

export default DeleteCategoryModal;
