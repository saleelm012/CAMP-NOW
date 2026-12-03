import { useState } from "react";
import { ImageOff, ZoomIn } from "lucide-react";

function GalleryImage({ src, alt, className, iconSize = 40 }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-400">
        <ImageOff size={iconSize} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function GalleryContent({ images, productName, onZoom }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeImage = images[activeIndex]?.url || null;

  return (
    <div className="space-y-4 rounded-2xl border border-gray-200/90 bg-white p-3.5 shadow-xs sm:p-5">
      {/* Main Image */}

      <div className="relative aspect-square overflow-hidden rounded-xl border border-gray-100 bg-[#FBFBFC]">
        <GalleryImage
          key={activeImage}
          src={activeImage}
          alt={productName}
          className="h-full w-full object-contain p-2 transition-transform duration-300"
          iconSize={64}
        />

        {activeImage && onZoom && (
          <button
            type="button"
            onClick={() => onZoom(activeImage)}
            aria-label="Zoom product image"
            className="absolute bottom-3.5 right-3.5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/95 text-gray-700 shadow-md backdrop-blur-xs transition hover:border-[#8B1D2C]/50 hover:text-[#8B1D2C]"
          >
            <ZoomIn size={19} />
          </button>
        )}
      </div>

      {/* Image Thumbnails */}

      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`h-18 w-18 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-[#FBFBFC] p-1 transition-all sm:h-20 sm:w-20 ${
                activeIndex === index
                  ? "border-[#8B1D2C] ring-2 ring-[#8B1D2C]/20"
                  : "border-gray-200 hover:border-gray-400"
              }`}
            >
              <GalleryImage
                src={image.url}
                alt={`${productName} ${index + 1}`}
                className="h-full w-full rounded-lg object-contain"
                iconSize={22}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductGallery({
  images = [],
  variantImages = [],
  productName = "Product",
  onZoom,
}) {
  const displayImages = variantImages.length > 0 ? variantImages : images;

  const galleryKey = JSON.stringify(displayImages.map((image) => image.url));

  return (
    <GalleryContent
      key={galleryKey}
      images={displayImages}
      productName={productName}
      onZoom={onZoom}
    />
  );
}

export default ProductGallery;
