import api from "../../../axios/axios";

// Get Customer Cart

export const getCart = async () => {
  const response = await api.get("/cart");

  return response.data;
};

// Add Product to Cart

export const addToCart = async (
  productId,
  variantId,
  quantity = 1,
) => {
  const response = await api.post("/cart", {
    productId,
    variantId,
    quantity,
  });

  return response.data;
};

// Update Cart Item Quantity

export const updateCartQuantity = async (
  cartItemId,
  quantity,
) => {
  const response = await api.patch(`/cart/${cartItemId}`, {
    quantity,
  });

  return response.data;
};

// Remove Cart Item

export const removeCartItem = async (cartItemId) => {
  const response = await api.delete(`/cart/${cartItemId}`);

  return response.data;
};

// Clear Customer Cart

export const clearCart = async () => {
  const response = await api.delete("/cart");

  return response.data;
};