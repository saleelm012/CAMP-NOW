const API_URL = import.meta.env.VITE_API_URL;

// Verify Razorpay Test Payment

export const verifyRazorpayPayment = async ({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const response = await fetch(
    `${API_URL}/orders/${encodeURIComponent(orderId)}/test-verify`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      }),
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Unable to verify payment");
  }

  return data;
};

// Recover Existing Razorpay Test Payment

export const recoverRazorpayPayment = async (orderId) => {
  const response = await fetch(
    `${API_URL}/orders/${encodeURIComponent(orderId)}/payment/recover`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Unable to recover payment");
  }

  return data;
};

// Cancel Pending Razorpay Test Payment

export const cancelRazorpayPayment = async (orderId) => {
  if (!orderId) {
    throw new Error("Order ID is required");
  }

  const response = await fetch(
    `${API_URL}/orders/${encodeURIComponent(orderId)}/payment/cancel`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Unable to cancel payment");

    error.statusCode = response.status;
    error.status = data.status;

    throw error;
  }

  if (
    data.success !== true ||
    data.status !== "cancelled" ||
    data.orderId !== String(orderId)
  ) {
    throw new Error("Unable to confirm payment cancellation");
  }

  return data;
};
