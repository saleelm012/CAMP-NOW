import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn, ZoomOut, RotateCcw, ImageOff } from "lucide-react";

function ZoomContent({ image, productName, onClose }) {
  const [zoom, setZoom] = useState(1);

  const [imageFailed, setImageFailed] = useState(false);

  const dialogRef = useRef(null);

  const closeButtonRef = useRef(null);

  const imageContainerRef = useRef(null);

  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current();
      }

      if (event.key === "Tab") {
        const focusableElements = dialogRef.current?.querySelectorAll(
          'button:not([disabled]), [tabindex="0"]',
        );

        if (!focusableElements?.length) return;

        const first = focusableElements[0];

        const last = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();

          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();

          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);

      previousFocus?.focus();
    };
  }, []);

  const handleZoomIn = () => {
    setZoom((previous) => Math.min(previous + 0.5, 3));
  };

  const handleZoomOut = () => {
    setZoom((previous) => Math.max(previous - 0.5, 1));
  };

  const handleReset = () => {
    setZoom(1);

    imageContainerRef.current?.scrollTo({
      top: 0,
      left: 0,
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-1000 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${productName} image preview`}
        onClick={(event) => event.stopPropagation()}
        className="relative flex h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl"
      >
        {/* Header */}

        <div className="flex items-center justify-between border-b border-white/10 bg-neutral-900/80 px-5 py-4">
          <h2 className="truncate text-sm font-semibold text-white sm:text-base">
            {productName}
          </h2>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="cursor-pointer rounded-full p-2 text-neutral-300 transition hover:bg-white/10 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        {/* Image Preview */}

        <div
          ref={imageContainerRef}
          tabIndex={0}
          aria-label="Scrollable product image"
          className="min-h-0 flex-1 overflow-auto"
        >
          {imageFailed ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-400">
              <ImageOff size={48} />

              <p>Unable to load image</p>
            </div>
          ) : (
            <div
              className="flex items-center justify-center"
              style={{
                width: `${zoom * 100}%`,
                height: `${zoom * 100}%`,
              }}
            >
              <img
                src={image}
                alt={productName}
                draggable={false}
                onError={() => setImageFailed(true)}
                className="h-full w-full select-none object-contain"
              />
            </div>
          )}
        </div>

        {/* Zoom Controls */}

        <div className="flex items-center justify-center gap-4 border-t border-white/10 bg-neutral-900 px-4 py-4">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom === 1 || imageFailed}
            aria-label="Zoom out"
            className="rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ZoomOut size={21} />
          </button>

          <span
            aria-live="polite"
            className="min-w-16 text-center text-sm font-medium text-white"
          >
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom === 3 || imageFailed}
            aria-label="Zoom in"
            className="rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ZoomIn size={21} />
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset zoom"
            className="rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
          >
            <RotateCcw size={19} />
          </button>
        </div>
      </div>
    </div>,

    document.body,
  );
}

function ProductImageZoom({ image, productName = "Product", onClose }) {
  if (!image) return null;

  return (
    <ZoomContent
      key={image}
      image={image}
      productName={productName}
      onClose={onClose}
    />
  );
}

export default ProductImageZoom;
