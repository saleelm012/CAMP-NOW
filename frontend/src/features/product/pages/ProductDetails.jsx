import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AlertCircle, RefreshCw, ArrowLeft } from "lucide-react";

import useProductDetails from "../hooks/useProductDetails";
import useRelatedProducts from "../hooks/useRelatedProducts";

import ProductGallery from "../components/ProductGallery";
import ProductImageZoom from "../components/ProductImageZoom";
import ProductVariantSelector from "../components/ProductVariantSelector";
import ProductInformation from "../components/ProductInformation";
import ProductBreadcrumbs from "../components/ProductBreadcrumbs";
import RelatedProducts from "../components/RelatedProducts";
import ProductDetailsSkeleton from "../components/ProductDetailsSkeleton";
import QuantitySelector from "../components/QuantitySelector";

import AddToCartButton from "../../cart/components/AddToCartButton";

import { useNotification } from "../../../context/NotificationContext";

function ProductDetailsContent({ productId }) {
  const navigate = useNavigate();

  const { showNotification } = useNotification();

  const redirectRef = useRef(false);

  // Product Details

  const { product, loading, error, isUnavailable, retry } =
    useProductDetails(productId);

  // Related Products

  const {
    products: relatedProducts,
    loading: relatedLoading,
    error: relatedError,
    retry: retryRelatedProducts,
  } = useRelatedProducts(productId);

  // Variant Selection State

  const [selectedColor, setSelectedColor] = useState("");

  const [selectedSize, setSelectedSize] = useState("");

  // Quantity State

  const [quantity, setQuantity] = useState(1);

  // Image Zoom State

  const [zoomImage, setZoomImage] = useState(null);

  // Scroll To Top

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [productId]);

  // Unavailable Product Handling

  useEffect(() => {
    if (!loading && isUnavailable && !redirectRef.current) {
      redirectRef.current = true;

      showNotification("This product is currently unavailable", "error");

      navigate("/shop", {
        replace: true,
      });
    }
  }, [loading, isUnavailable, navigate, showNotification]);

  // Select First Available Color

  useEffect(() => {
    if (!product) return;

    const firstAvailableVariant = product.variants.find(
      (variant) => variant.stock > 0,
    );

    setSelectedColor(firstAvailableVariant?.color || "");

    setSelectedSize("");

    setQuantity(1);
  }, [product]);

  // Color Change

  const handleColorChange = (color) => {
    if (color === selectedColor) return;

    setSelectedColor(color);

    setSelectedSize("");

    setQuantity(1);
  };

  // Size Change

  const handleSizeChange = (size) => {
    if (size === selectedSize) return;

    const variant = product?.variants.find(
      (variant) =>
        variant.color === selectedColor &&
        variant.size === size &&
        variant.stock > 0,
    );

    if (!variant) return;

    setSelectedSize(size);

    setQuantity(1);
  };

  // Identify Selected Variant

  const selectedVariant = product?.variants.find(
    (variant) =>
      variant.color === selectedColor &&
      variant.size === selectedSize &&
      variant.stock > 0,
  );

  // Quantity Change

  const handleQuantityChange = (newQuantity) => {
    if (!selectedVariant) return;

    if (
      !Number.isSafeInteger(newQuantity) ||
      newQuantity < 1 ||
      newQuantity > selectedVariant.stock
    ) {
      return;
    }

    setQuantity(newQuantity);
  };

  // Identify Color Specific Images

  const colorVariantWithImages = product?.variants.find(
    (variant) =>
      variant.color === selectedColor &&
      variant.stock > 0 &&
      variant.images?.length > 0,
  );

  // Gallery Images

  const variantImages = selectedVariant
    ? selectedVariant.images || []
    : colorVariantWithImages?.images || [];

  // Loading State

  if (loading || isUnavailable) {
    return (
      <main className="min-h-screen bg-[#FBFBFC]">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <ProductDetailsSkeleton />
        </div>
      </main>
    );
  }

  // Error State

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#FBFBFC] px-4 py-20">
        <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-xs">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertCircle size={30} />
          </div>

          <h1 className="text-xl font-bold text-gray-900">
            Unable to load product
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {error || "Product details could not be loaded."}
          </p>

          <button
            type="button"
            onClick={retry}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#701724]"
          >
            <RefreshCw size={17} />
            Try Again
          </button>

          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#8B1D2C]"
          >
            <ArrowLeft size={16} />
            Back to Shop
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumb Navigation */}

        <ProductBreadcrumbs product={product} />

        {/* Main Product Layout */}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,560px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,620px)_minmax(0,1fr)] lg:gap-10">
          {/* Product Image Gallery */}

          <div className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <ProductGallery
                images={product.images}
                variantImages={variantImages}
                productName={product.name}
                onZoom={setZoomImage}
              />
            </div>
          </div>

          {/* Product Information */}

          <div className="min-w-0">
            <ProductInformation product={product}>
              {/* Color & Size Selection */}

              <ProductVariantSelector
                variants={product.variants}
                selectedColor={selectedColor}
                selectedSize={selectedSize}
                onColorChange={handleColorChange}
                onSizeChange={handleSizeChange}
              />

              {/* Quantity Selection */}

              <QuantitySelector
                quantity={quantity}
                maxQuantity={selectedVariant?.stock || 0}
                onQuantityChange={handleQuantityChange}
                disabled={!selectedVariant}
              />

              {/* Add to Cart */}

              <AddToCartButton
                productId={product._id}
                selectedVariant={selectedVariant}
                quantity={quantity}
              />
            </ProductInformation>
          </div>
        </div>

        {/* Related Products */}

        <RelatedProducts
          products={relatedProducts}
          loading={relatedLoading}
          error={relatedError}
          retry={retryRelatedProducts}
        />

        {/* Image Zoom Modal */}

        <ProductImageZoom
          image={zoomImage}
          productName={product.name}
          onClose={() => setZoomImage(null)}
        />
      </div>
    </main>
  );
}

function ProductDetails() {
  const { id } = useParams();

  return <ProductDetailsContent key={id} productId={id} />;
}

export default ProductDetails;
