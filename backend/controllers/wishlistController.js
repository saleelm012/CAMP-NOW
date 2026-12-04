import {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
} from "../services/wishlistService.js";

// Common error handler

const handleError = (res, error) => {
  if ([400, 404, 409].includes(error.statusCode)) {
    return res.status(error.statusCode).json({
      message: error.message,
    });
  }

  console.error("Wishlist controller error:", error);

  return res.status(500).json({
    message: "Internal server error",
  });
};

// Add product to wishlist

export const addWishlistItem = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    const wishlist = await addToWishlist(userId, productId);

    return res.status(200).json({
      message: "Product added to wishlist successfully",
      products: wishlist.products,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Remove product from wishlist

export const removeWishlistItem = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    const wishlist = await removeFromWishlist(userId, productId);

    return res.status(200).json({
      message: "Product removed from wishlist successfully",
      products: wishlist?.products || [],
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get user wishlist

export const getWishlistItems = async (req, res) => {
  try {
    const userId = req.user._id;

    const products = await getWishlist(userId);

    return res.status(200).json({
      message: "Wishlist fetched successfully",
      products,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
