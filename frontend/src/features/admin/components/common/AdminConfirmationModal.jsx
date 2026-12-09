import { useEffect, useId, useRef } from "react";
import { Trash2, X, AlertTriangle } from "lucide-react";

function AdminConfirmationModal({
  isOpen = false,
  title = "Confirm Removal",
  message = "Are you sure you want to remove this item?",
  warning = "",
  confirmText = "Remove",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  children,
  disabled = false,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleCancel = () => {
    if (disabled) return;

    onCancel?.();
  };

  const handleConfirm = () => {
    if (disabled) return;

    onConfirm?.();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={(event) => {
        event.preventDefault();
        handleCancel();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 p-0 text-white shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-xs"
    >
      {/* Modal Header */}
      <div className="flex items-start justify-between p-6 pb-0">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-800/50 bg-red-950/50 text-red-400 shadow-inner">
          <Trash2 size={23} />
        </div>

        <button
          type="button"
          aria-label="Close confirmation"
          onClick={handleCancel}
          disabled={disabled}
          className="cursor-pointer rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={18} />
        </button>
      </div>

      {/* Modal Body */}
      <div className="p-6">
        <div className="space-y-2">
          <h2 id={titleId} className="text-lg font-bold tracking-tight text-white">
            {title}
          </h2>

          <p
            id={messageId}
            className="text-sm leading-relaxed text-neutral-400"
          >
            {message}
          </p>
        </div>

        {/* Additional Information */}
        {children && (
          <div className="mt-4 rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-4">
            {children}
          </div>
        )}

        {/* Warning */}
        {warning && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-800/50 bg-amber-950/35 p-3.5 text-xs leading-relaxed text-amber-300">
            <AlertTriangle
              size={16}
              className="mt-0.5 shrink-0 text-amber-400"
            />

            <p>{warning}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse gap-3 border-t border-neutral-800/80 bg-neutral-950/40 px-6 py-4 sm:flex-row sm:items-center sm:justify-end">
        <button
          ref={cancelRef}
          type="button"
          onClick={handleCancel}
          disabled={disabled}
          className="cursor-pointer rounded-xl border border-neutral-800 bg-neutral-950/70 px-5 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800/80 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {cancelText}
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={disabled}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/30 transition-all hover:bg-[#A32335] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={15} />
          <span>{confirmText}</span>
        </button>
      </div>
    </dialog>
  );
}

export default AdminConfirmationModal;
