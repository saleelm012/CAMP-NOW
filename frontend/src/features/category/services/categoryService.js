import api from "../../../axios/axios";

export const getCustomerCategories = async () => {
  const response = await api.get("/categories");

  return response.data;
};