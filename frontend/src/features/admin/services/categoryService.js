import api from "../../../axios/axios";

// Convert category data to FormData
const buildCategoryFormData = (data) => {
  const formData = new FormData();

  formData.append("name", data.name);

  if (data.description !== undefined) {
    formData.append("description", data.description);
  }

  if (data.isActive !== undefined) {
    formData.append("isActive", String(data.isActive));
  }

  if (data.image instanceof File) {
    formData.append("image", data.image);
  }

  return formData;
};

// Get categories
export const getCategories = async (params) => {
  const response = await api.get("/admin/categories", {
    params,
  });

  return response.data;
};

// Add category
export const addCategory = async (data) => {
  const formData = buildCategoryFormData(data);

  const response = await api.post("/admin/categories", formData);

  return response.data;
};

// Edit category
export const editCategory = async (id, data) => {
  const formData = buildCategoryFormData(data);

  const response = await api.patch(`/admin/categories/${id}`, formData);

  return response.data;
};

// Delete category
export const deleteCategory = async (id) => {
  const response = await api.delete(`/admin/categories/${id}`);

  return response.data;
};
