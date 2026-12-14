import api from "../../../axios/axios";

// Get Customer Addresses

export const getAddresses = async () => {
  const response = await api.get("/addresses");

  return response.data;
};
