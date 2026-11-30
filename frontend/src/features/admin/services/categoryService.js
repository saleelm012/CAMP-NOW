import api from "../../../axios/axios";

// Get categories
export const getCategories = async (params) => {

    const response = await api.get("/admin/categories", {
        params
    });

    return response.data;
};


// Add category
export const addCategory = async (data) => {

    const response = await api.post("/admin/categories", data);

    return response.data;
};


// Edit category
export const editCategory = async (id, data) => {

    const response = await api.patch(
        `/admin/categories/${id}`,
        data
    );

    return response.data;
};


// Delete category
export const deleteCategory = async (id) => {

    const response = await api.delete(
        `/admin/categories/${id}`
    );

    return response.data;
};