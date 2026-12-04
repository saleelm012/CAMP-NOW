import {
  addToCart,
  getCart,
  updateCartQuantity,
  removeCartItem,
  clearCart,
} from "../services/cartService.js";

// Handle Cart Controller Errors

const handleCartError = (res, error) => {
  const statusCode = error.statusCode;

  if ([400, 404, 409].includes(statusCode)) {
    return res.status(statusCode).json({
      message: error.message,
    });
  }

  console.error("Cart error:", error);

  return res.status(500).json({
    message: "Something went wrong. Please try again.",
  });
};

// Add Product to Cart

export const addToCartController = async (req, res) => {
  try {
    const userId = req.user._id;

    const { productId, variantId, quantity = 1 } = req.body || {};

    await addToCart(userId, productId, variantId, quantity);

    return res.status(200).json({
      message: "Product added to cart successfully",
    });
  } catch (error) {
    return handleCartError(res, error);
  }
};

// Get Customer Cart

export const getCartController = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await getCart(userId);

    return res.status(200).json(cart);
  } catch (error) {
    return handleCartError(res, error);
  }
};

// Update Cart Item Quantity

export const updateCartQuantityController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { cartItemId } = req.params;
    const { quantity } = req.body || {};

    await updateCartQuantity(userId, cartItemId, quantity);

    return res.status(200).json({
      message: "Cart quantity updated successfully",
    });
  } catch (error) {
    return handleCartError(res, error);
  }
};

// Remove Cart Item

export const removeCartItemController = async (req, res) => {
  try {
    const userId = req.user._id;
    const { cartItemId } = req.params;

    await removeCartItem(userId, cartItemId);

    return res.status(200).json({
      message: "Product removed from cart successfully",
    });
  } catch (error) {
    return handleCartError(res, error);
  }
};

// Clear Customer Cart

export const clearCartController = async (req, res) => {
  try {
    const userId = req.user._id;

    await clearCart(userId);

    return res.status(200).json({
      message: "Cart cleared successfully",
    });
  } catch (error) {
    return handleCartError(res, error);
  }
};
