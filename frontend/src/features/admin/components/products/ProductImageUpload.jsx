import { useState, useRef, useEffect } from "react";
import { ImagePlus, X, ImageIcon } from "lucide-react";
import ImageCropModal from "./ImageCropModal";

function ImagePreview({ image }) {
  const [preview, setPreview] = useState(image.url || "");

  useEffect(() => {
    if (!image.file) {
      setPreview(image.url || "");
      return;
    }

    const objectUrl = URL.createObjectURL(image.file);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [image.file, image.url]);

  return (
    <img
      src={preview}
      alt="Product preview"
      className="h-full w-full object-cover"
    />
  );
}

function ProductImageUpload({
  images = [],
  onChange,
  maxImages = 5,
  label = "Product Images",
  required = false,
  disabled = false,
  error = "",
}) {
  const [cropSource, setCropSource] = useState(null);
  const [imageQueue, setImageQueue] = useState([]);
  const [localError, setLocalError] = useState("");

  const inputRef = useRef(null);

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  const maxFileSize = 5 * 1024 * 1024;

  useEffect(() => {
    if (!cropSource) return;

    return () => {
      URL.revokeObjectURL(cropSource);
    };
  }, [cropSource]);

  const openCrop = (file) => {
    const objectUrl = URL.createObjectURL(file);

    setCropSource(objectUrl);
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files || []);

    event.target.value = "";

    setLocalError("");

    if (!files.length || disabled || cropSource) return;

    const remainingSlots = maxImages - images.length;

    if (files.length > remainingSlots) {
      setLocalError(
        `You can upload a maximum of ${maxImages} images.`
      );
      return;
    }

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setLocalError(
          "Only JPG, PNG and WebP images are allowed."
        );
        return;
      }

      if (file.size > maxFileSize) {
        setLocalError(
          "Each image must be smaller than or equal to 5 MB."
        );
        return;
      }
    }

    const [firstFile, ...remainingFiles] = files;

    setImageQueue(remainingFiles);

    openCrop(firstFile);
  };

  const handleCropSave = (croppedFile) => {
    if (
      !allowedTypes.includes(croppedFile.type) ||
      croppedFile.size > maxFileSize
    ) {
      throw new Error("Invalid cropped image");
    }

    if (images.length >= maxImages) {
      throw new Error("Maximum image limit reached");
    }

    const newImage = {
      id: crypto.randomUUID(),
      file: croppedFile,
    };

    onChange([...images, newImage]);

    setLocalError("");

    if (imageQueue.length > 0) {
      const [nextFile, ...remainingFiles] = imageQueue;

      setImageQueue(remainingFiles);

      openCrop(nextFile);
    } else {
      setCropSource(null);
    }
  };

  const handleCancelCrop = () => {
    setCropSource(null);
    setImageQueue([]);
  };

  const handleRemove = (index) => {
    if (disabled || cropSource) return;

    const updatedImages = images.filter(
      (_, imageIndex) => imageIndex !== index
    );

    onChange(updatedImages);

    setLocalError("");
  };

  return (
    <div className="space-y-3">

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-300">
          {label}

          {required && (
            <span className="ml-1 text-[#8B1D2C]">*</span>
          )}
        </label>

        <span className="text-xs font-mono text-neutral-400 bg-neutral-950/70 border border-neutral-800 px-2.5 py-1 rounded-lg">
          {images.length}/{maxImages} images
        </span>
      </div>

      {/* Hidden File Input */}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        disabled={disabled || Boolean(cropSource)}
        className="hidden"
      />

      {/* Image Grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">

        {images.map((image, index) => (
          <div
            key={image.id || image.publicId}
            className="group relative aspect-square overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-sm"
          >
            <ImagePreview image={image} />

            {index === 0 && (
              <span className="absolute bottom-2 left-2 rounded-lg bg-[#8B1D2C]/90 border border-[#E5A8B0]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                Primary
              </span>
            )}

            <button
              type="button"
              onClick={() => handleRemove(index)}
              disabled={disabled || Boolean(cropSource)}
              aria-label={`Remove image ${index + 1}`}
              className="absolute right-2 top-2 rounded-full bg-black/75 border border-white/10 p-1.5 text-white transition-colors hover:bg-red-600 disabled:opacity-50 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {/* Upload Button */}
        {images.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || Boolean(cropSource)}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-700/80 bg-neutral-950/50 text-neutral-400 transition-all hover:border-[#8B1D2C] hover:bg-[#8B1D2C]/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-300">
              <ImagePlus size={20} />
            </div>

            <span className="text-xs font-semibold">
              Add Images
            </span>
          </button>
        )}

      </div>

      {/* Upload Instructions */}
      <div className="flex items-start gap-2 text-xs text-neutral-500">
        <ImageIcon size={15} className="mt-0.5 shrink-0 text-neutral-400" />

        <p>
          JPG, PNG or WebP. Maximum 5 MB per image.
          Images will be cropped to a 1:1 square before uploading.
        </p>
      </div>

      {/* Error Message */}
      {(localError || error) && (
        <p role="alert" className="text-xs text-red-400">
          {localError || error}
        </p>
      )}

      {/* Image Crop Modal */}
      {cropSource && (
        <ImageCropModal
          key={cropSource}
          imageSrc={cropSource}
          onClose={handleCancelCrop}
          onCrop={handleCropSave}
        />
      )}

    </div>
  );
}

export default ProductImageUpload;
