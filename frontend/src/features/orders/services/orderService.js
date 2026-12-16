import api from "../../../axios/axios";

// Place Order

export const placeOrder = async ({
  addressId,
  paymentMethod,
  idempotencyKey,
  checkoutFingerprint,
}) => {
  const response = await api.post("/orders", {
    addressId,
    paymentMethod,
    idempotencyKey,
    checkoutFingerprint,
  });

  return response.data;
};

// Recover Existing Order

export const recoverOrder = async (idempotencyKey) => {
  const response = await api.get(
    `/orders/recovery/${encodeURIComponent(idempotencyKey)}`,
  );

  return response.data;
};

// Get Active Payment Reservation

export const getActiveReservation = async () => {
  const response = await api.get("/orders/active-reservation");

  return response.data;
};

// Get Specific Order Payment Status

export const getPaymentStatus = async (orderId) => {
  const response = await api.get(
    `/orders/${encodeURIComponent(orderId)}/payment-status`,
  );

  return response.data;
};

// Get Customer Orders

export const getMyOrders = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  sort = "latest",
} = {}) => {
  const response = await api.get("/orders/my-orders", {
    params: {
      page,
      limit,
      search,
      status,
      sort,
    },
  });

  return response.data;
};

// Get Single Order Details

export const getOrderDetails = async (orderId) => {
  const response = await api.get(`/orders/${encodeURIComponent(orderId)}`);

  return response.data;
};

// Cancel Customer Order

export const cancelOrder = async (orderId, reason, refundMethod) => {
  const response = await api.post(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      reason,

      ...(refundMethod !== undefined && {
        refundMethod,
      }),
    },
  );

  return response.data;
};

// Request Customer Order Return

export const requestReturn = async (
  orderId,
  reason,
  refundMethod = "original_payment",
) => {
  const response = await api.post(
    `/orders/${encodeURIComponent(orderId)}/return`,
    {
      reason,
      refundMethod,
    },
  );

  return response.data;
};
