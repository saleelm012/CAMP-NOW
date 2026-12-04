import { ShoppingCart, LoaderCircle } from "lucide-react";

import useCart from "../hooks/useCart";
import { useNotification } from "../../../context/NotificationContext";

const AddToCartButton = ({ productId, selectedVariant, quantity = 1 }) => {
  const { addToCart, loading, error, actionLoading } = useCart();

  const { showNotification } = useNotification();

  // Handle Add to Cart

  const handleAddToCart = async () => {
    if (loading || actionLoading || error) return;

    if (!selectedVariant) {
      showNotification("Please select a color and size", "error");

      return;
    }

    if (!selectedVariant._id) {
      showNotification("Selected variant is unavailable", "error");

      return;
    }

    if (selectedVariant.stock <= 0) {
      showNotification("Selected variant is out of stock", "error");

      return;
    }

    // Validate Quantity

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      showNotification("Please select a valid quantity", "error");

      return;
    }

    // Validate Available Stock

    if (quantity > selectedVariant.stock) {
      showNotification(
        `Only ${selectedVariant.stock} units are available in stock`,
        "error",
      );

      return;
    }

    await addToCart(productId, selectedVariant._id, quantity);
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={loading || actionLoading || Boolean(error)}
      className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-linear-to-r from-[#8B1D2C] to-[#6D1320] px-6 text-sm font-bold tracking-wide text-white shadow-md shadow-[#8B1D2C]/25 transition-all duration-200 hover:from-[#A12335] hover:to-[#8B1D2C] hover:shadow-lg hover:shadow-[#8B1D2C]/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:h-13"
    >
      {actionLoading ? (
        <LoaderCircle size={19} className="animate-spin" />
      ) : (
        <ShoppingCart size={19} strokeWidth={2} />
      )}

      {actionLoading
        ? "Updating Cart..."
        : loading
          ? "Loading Cart..."
          : error
            ? "Cart Unavailable"
            : "Add to Cart"}
    </button>
  );
};

export default AddToCartButton;
