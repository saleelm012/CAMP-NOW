import api from "../../../axios/axios";

// Get Checkout Summary

export const getCheckoutSummary = async (addressId = null) => {
  const response = await api.get("/checkout", {
    params: addressId ? { addressId } : {},
  });

  return response.data;
};
