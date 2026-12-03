import api from "../../../axios/axios";

// Get Customer Products

export const getCustomerProducts = async (params = {}) => {
  const response = await api.get("/products", {
    params,
  });

  return response.data;
};

// Get Single Product Details

export const getProductDetails = async (productId) => {
  const response = await api.get(`/products/${productId}`);

  return response.data;
};

// Get Related Products

export const getRelatedProducts = async (productId) => {
  const response = await api.get(`/products/${productId}/related`);

  return response.data;
};
