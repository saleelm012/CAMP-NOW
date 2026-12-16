import { PAYMENT_METHOD } from "../constants/orderConstants.js";

// Format Currency

export const formatCurrency = (amount, currency = "INR") => {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount / 100);
};

// Format Order Amount

export const formatOrderAmount = (pricing) => {
  return formatCurrency(pricing?.totalAmount, pricing?.currency || "INR");
};

// Format Date

export const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Format Date and Time

export const formatDateTime = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Format Payment Method

export const getPaymentMethodLabel = (method) => {
  switch (method) {
    case PAYMENT_METHOD.COD:
      return "Cash on Delivery";

    case PAYMENT_METHOD.RAZORPAY:
      return "Online Payment";

    case PAYMENT_METHOD.WALLET:
      return "Wallet Payment";

    default:
      return "Unknown";
  }
};
