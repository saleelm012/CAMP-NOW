import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const adminOrderApi = axios.create({
  baseURL: `${API_URL}/admin/orders`,
  withCredentials: true,
});

// Handle API Errors

const handleApiError = (error, fallbackMessage) => {
  throw new Error(
    error.response?.data?.message || error.message || fallbackMessage,
  );
};

// Get All Orders

export const getAdminOrders = async (params = {}, signal) => {
  try {
    const response = await adminOrderApi.get("", {
      params,
      signal,
    });

    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }

    handleApiError(error, "Failed to fetch orders");
  }
};

// Get Single Order Details

export const getAdminOrderDetails = async (orderId, signal) => {
  try {
    const response = await adminOrderApi.get(`/${orderId}`, {
      signal,
    });

    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      throw error;
    }

    handleApiError(error, "Failed to fetch order details");
  }
};

// Update Order Status

export const updateAdminOrderStatus = async (orderId, statusData) => {
  try {
    const response = await adminOrderApi.patch(
      `/${orderId}/status`,
      statusData,
    );

    return response.data;
  } catch (error) {
    handleApiError(error, "Failed to update order status");
  }
};

// Review Order Return Request

export const reviewOrderReturn = async (
  orderId,
  { status, adminNote = "" },
) => {
  try {
    const response = await adminOrderApi.patch(
      `/${encodeURIComponent(orderId)}/return/review`,
      {
        status,
        adminNote,
      },
    );

    return response.data;
  } catch (error) {
    handleApiError(error, "Failed to review return request");
  }
};

// Complete Order Return

export const completeOrderReturn = async (
  orderId,
  { productReceived, restoreStock, note = "" },
) => {
  try {
    const response = await adminOrderApi.patch(
      `/${encodeURIComponent(orderId)}/return/complete`,
      {
        productReceived,
        restoreStock,
        note,
      },
    );

    return response.data;
  } catch (error) {
    handleApiError(error, "Failed to complete order return");
  }
};

// Process Order Refund

export const processOrderRefund = async (
  orderId,
  {
    refundConfirmed = false,
    refundMethod = "original_payment",
    customerConsentConfirmed = false,
    note = "",
  } = {},
) => {
  try {
    const response = await adminOrderApi.patch(
      `/${encodeURIComponent(orderId)}/refund`,
      {
        refundConfirmed,
        refundMethod,
        customerConsentConfirmed,
        note,
      },
    );

    return response.data;
  } catch (error) {
    handleApiError(error, "Failed to process order refund");
  }
};
