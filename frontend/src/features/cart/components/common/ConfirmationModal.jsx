import { useEffect, useRef } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";

const ConfirmationModal = ({
  isOpen,
  title = "Are you sure?",
  message = "Do you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  loading = false,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirmation-title"
      aria-describedby="confirmation-message"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) {
          onCancel();
        }
      }}
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      {/* Warning Icon */}

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
        <AlertTriangle size={28} className="text-red-600" />
      </div>

      {/* Title */}

      <h2
        id="confirmation-title"
        className="mt-5 text-center text-xl font-bold text-gray-900"
      >
        {title}
      </h2>

      {/* Message */}

      <p
        id="confirmation-message"
        className="mt-3 text-center text-sm leading-relaxed text-gray-500"
      >
        {message}
      </p>

      {/* Action Buttons */}

      <div className="mt-7 grid grid-cols-2 gap-3">
        <button
          type="button"
          autoFocus
          disabled={loading}
          onClick={onCancel}
          className="cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {cancelText}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && <LoaderCircle size={17} className="animate-spin" />}

          {loading ? "Please wait..." : confirmText}
        </button>
      </div>
    </dialog>
  );
};

export default ConfirmationModal;
