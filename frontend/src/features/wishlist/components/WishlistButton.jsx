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
      className={`flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border-2 px-5 text-sm font-bold transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${
        wishlisted
          ? "border-[#8B1D2C]/35 bg-[#8B1D2C]/8 text-[#8B1D2C] shadow-2xs"
          : "border-gray-200 bg-[#FBFBFC] text-gray-800 hover:border-[#8B1D2C]/60 hover:bg-[#8B1D2C]/5 hover:text-[#8B1D2C]"
      }`}
    >
      <Heart
        size={19}
        strokeWidth={2}
        fill={wishlisted ? "currentColor" : "none"}
      />

      {wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
    </button>
  );
}

export default WishlistButton;