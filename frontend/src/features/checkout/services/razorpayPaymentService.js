import api from "../../../axios/axios";

// Normalize Payment API Error

const createPaymentError = (error, fallbackMessage) => {
  const paymentError = new Error(
    error.response?.data?.message || fallbackMessage,
  );

  paymentError.statusCode = error.response?.status;
  paymentError.status = error.response?.data?.status;

  return paymentError;
};

// Verify Razorpay Test Payment

export const verifyRazorpayPayment = async ({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  try {
    const { data } = await api.post(
      `/orders/${encodeURIComponent(orderId)}/test-verify`,
      {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      },
    );

    return data;
  } catch (error) {
    throw createPaymentError(error, "Unable to verify payment");
  }
};

// Recover Existing Razorpay Test Payment

export const recoverRazorpayPayment = async (orderId) => {
  try {
    const { data } = await api.post(
      `/orders/${encodeURIComponent(orderId)}/payment/recover`,
    );

    return data;
  } catch (error) {
    throw createPaymentError(error, "Unable to recover payment");
  }
};

// Cancel Pending Razorpay Test Payment

export const cancelRazorpayPayment = async (orderId) => {
  if (!orderId) {
    throw new Error("Order ID is required");
  }

  let data;

  try {
    const response = await api.post(
      `/orders/${encodeURIComponent(orderId)}/payment/cancel`,
    );

    data = response.data;
  } catch (error) {
    throw createPaymentError(error, "Unable to cancel payment");
  }

  if (
    data?.success !== true ||
    data?.status !== "cancelled" ||
    data?.orderId !== String(orderId)
  ) {
    throw new Error("Unable to confirm payment cancellation");
  }

  return data;
};
