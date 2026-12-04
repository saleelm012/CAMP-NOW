import api from "../../../axios/axios";

// Get Wishlist

export const getWishlist = async () => {
  const response = await api.get("/wishlist");

  return response.data;
};

// Add Product to Wishlist

export const addToWishlist = async (productId) => {
  const response = await api.post(`/wishlist/${productId}`);

  return response.data;
};

// Remove Product from Wishlist

export const removeFromWishlist = async (productId) => {
  const response = await api.delete(`/wishlist/${productId}`);

  return response.data;
};
