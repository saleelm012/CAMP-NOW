import { Heart } from "lucide-react";
import useWishlist from "../hooks/useWishlist";

function WishlistButton({ productId }) {
  const {
    isWishlisted,
    toggleWishlist,
    loading,
    actionLoading,
    error,
  } = useWishlist();

  const wishlisted = isWishlisted(productId);

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(productId)}
      disabled={loading || actionLoading || Boolean(error)}
      aria-pressed={wishlisted}
      className={`flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
        wishlisted
          ? "border-[#8B1D2C]/30 bg-[#8B1D2C]/5 text-[#8B1D2C]"
          : "border-gray-300 bg-white text-gray-700 hover:border-[#8B1D2C] hover:bg-[#8B1D2C]/5 hover:text-[#8B1D2C]"
      }`}
    >
      <Heart
        size={20}
        strokeWidth={1.8}
        fill={wishlisted ? "currentColor" : "none"}
      />

      {wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
    </button>
  );
}

export default WishlistButton;