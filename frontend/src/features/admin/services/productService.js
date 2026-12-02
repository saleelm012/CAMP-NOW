import api from "../../../axios/axios";

export const getProducts = async (params) => {
    const response = await api.get("/admin/products", {
        params
    });

    return response.data;
};

export const getProductById = async (id) => {
    const response = await api.get(`/admin/products/${id}`);

    return response.data;
};

export const addProduct = async (formData) => {
    const response = await api.post(
        "/admin/products",
        formData
    );

    return response.data;
};

export const editProduct = async (id, formData) => {
    const response = await api.patch(
        `/admin/products/${id}`,
        formData
    );

    return response.data;
};

export const deleteProduct = async (id) => {
    const response = await api.delete(
        `/admin/products/${id}`
    );

    return response.data;
};

// Restore deleted product
export const restoreProduct = async (id) => {
    const response = await api.patch(
        `/admin/products/${id}/restore`
    );

    return response.data;
};