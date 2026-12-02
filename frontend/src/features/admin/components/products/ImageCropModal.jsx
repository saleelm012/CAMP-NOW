import { useState, useRef } from "react";
import Cropper from "react-easy-crop";
import { X, Crop, Loader2 } from "lucide-react";

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = reject;

    image.src = url;
  });

async function getCroppedImage(imageSrc, pixelCrop) {
  const image = await createImage(imageSrc);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Image processing is unavailable");
  }

  const outputSize = Math.min(
    1200,
    pixelCrop.width,
    pixelCrop.height
  );

  canvas.width = outputSize;
  canvas.height = outputSize;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to crop image"));
          return;
        }

        const file = new File(
          [blob],
          `product-${crypto.randomUUID()}.webp`,
          { type: "image/webp" }
        );

        resolve(file);
      },
      "image/webp",
      0.9
    );
  });
}

function ImageCropModal({ imageSrc, onClose, onCrop }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const processingRef = useRef(false);

  const handleCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const handleSave = async () => {
    if (!croppedAreaPixels || processingRef.current) return;

    processingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const croppedFile = await getCroppedImage(
        imageSrc,
        croppedAreaPixels
      );

      await onCrop(croppedFile);
    } catch {
      setError("Failed to process image. Please try again.");
    } finally {
      processingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-modal-title"
        className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 p-5">

          <div className="flex items-center gap-3">
            <Crop size={20} className="text-[#E5A8B0]" />

            <div>
              <h2
                id="crop-modal-title"
                className="text-lg font-semibold text-white"
              >
                Crop Product Image
              </h2>

              <p className="text-xs text-neutral-400">
                Adjust your image before uploading
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close crop modal"
            className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>

        </div>

        {/* Crop Area */}
        <div className="relative h-70 sm:h-90 bg-black">

          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            minZoom={1}
            maxZoom={3}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
            showGrid={true}
          />

        </div>

        {/* Zoom Control */}
        <div className="space-y-3 p-5">

          <div className="flex items-center justify-between">
            <label
              htmlFor="image-zoom"
              className="text-sm font-medium text-neutral-300"
            >
              Zoom
            </label>

            <span className="text-sm text-neutral-400">
              {zoom.toFixed(1)}x
            </span>
          </div>

          <input
            id="image-zoom"
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            disabled={loading}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full cursor-pointer accent-[#8B1D2C]"
          />

          <p className="text-xs text-neutral-500">
            Aspect ratio: 1:1 • Maximum resolution: 1200 × 1200
          </p>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-neutral-800 p-5">

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-300 hover:bg-neutral-800 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !croppedAreaPixels}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#8B1D2C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#A32638] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Crop size={16} />
                Apply Crop
              </>
            )}
          </button>

        </div>

      </div>
    </div>
  );
}

export default ImageCropModal;