import { RETURN_WINDOW_MS } from "../constants/returnConstants";

import {
  isSandboxPaymentEnabled,
  isWalletPaymentEnabled,
} from "../../../config/sandboxPayment.js";

// Order Status Configuration

const ORDER_STATUS_CONFIG = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },

  confirmed: {
    label: "Confirmed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },

  shipped: {
    label: "Shipped",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },

  out_for_delivery: {
    label: "Out for Delivery",
    className: "bg-purple-50 text-purple-700 border-purple-200",
  },

  delivered: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },

  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700 border-red-200",
  },

  returned: {
    label: "Returned",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

// Payment Status Configuration

const PAYMENT_STATUS_CONFIG = {
  pending: {
    label: "Payment Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },

  paid: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },

  failed: {
    label: "Payment Failed",
    className: "bg-red-50 text-red-700 border-red-200",
  },

  cancelled: {
    label: "Payment Cancelled",
    className: "bg-red-50 text-red-700 border-red-200",
  },

  refund_pending: {
    label: "Refund Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },

  refunded: {
    label: "Refunded",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },

  refund_failed: {
    label: "Refund Failed",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

// Default Status

const DEFAULT_STATUS = {
  label: "Unknown",
  className: "bg-slate-100 text-slate-600 border-slate-200",
};

// Get Order Status

export const getOrderStatus = (status) => {
  return Object.hasOwn(ORDER_STATUS_CONFIG, status)
    ? ORDER_STATUS_CONFIG[status]
    : DEFAULT_STATUS;
};

// Get Payment Status

export const getPaymentStatus = (status) => {
  return Object.hasOwn(PAYMENT_STATUS_CONFIG, status)
    ? PAYMENT_STATUS_CONFIG[status]
    : DEFAULT_STATUS;
};

// Get Payment Method Label

export const getPaymentMethodLabel = (method) => {
  switch (method) {
    case "COD":
      return "Cash on Delivery";

    case "RAZORPAY":
      return "Online Payment (Razorpay)";

    case "WALLET":
      return "Wallet Payment";

    default:
      return "Unknown Payment Method";
  }
};

// Format Currency

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export const formatCurrency = (amount) => {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    return "—";
  }

  return currencyFormatter.format(amount / 100);
};

// Format Order Date

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export const formatOrderDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "—";
  }

  return dateFormatter.format(date);
};

// Check Pending Online Payment

export const isPendingOnlinePayment = (order) => {
  return Boolean(
    order &&
    order.paymentMethod === "RAZORPAY" &&
    order.paymentStatus === "pending" &&
    order.orderStatus === "pending" &&
    order.inventoryStatus === "reserved",
  );
};

// Check Resume Payment Eligibility

export const canResumePayment = (order) => {
  if (!isSandboxPaymentEnabled()) return false;

  if (!isPendingOnlinePayment(order)) {
    return false;
  }

  if (!order.reservationExpiresAt) {
    return false;
  }

  const expiryTime = new Date(order.reservationExpiresAt).getTime();

  return Number.isFinite(expiryTime) && expiryTime > Date.now();
};

// Check Order Cancellation Eligibility

export const canCancelOrder = (order) => {
  if (!order) return false;

  // Only Confirmed Orders Can Be Cancelled Here

  if (order.orderStatus !== "confirmed") {
    return false;
  }

  // Inventory Must Be Deducted

  if (order.inventoryStatus !== "deducted") {
    return false;
  }

  // Allow Pending Cash on Delivery Orders

  const isCODOrder =
    order.paymentMethod === "COD" && order.paymentStatus === "pending";

  // Allow Paid Razorpay Test Orders

  const isPaidTestOrder =
    isSandboxPaymentEnabled() &&
    order.paymentMethod === "RAZORPAY" &&
    order.paymentStatus === "paid" &&
    order.paymentProviderMode === "test";
  // Allow Paid Wallet Orders in Sandbox or Demo Mode

  const isPaidWalletOrder =
    isWalletPaymentEnabled() &&
    order.paymentMethod === "WALLET" &&
    order.paymentStatus === "paid";

  return isCODOrder || isPaidTestOrder || isPaidWalletOrder;
};

// Check Pending Payment Cancellation Eligibility

export const canCancelPayment = (order) => {
  return isSandboxPaymentEnabled() && isPendingOnlinePayment(order);
};

// Check Order Return Eligibility

export const canReturnOrder = (order) => {
  if (!order) return false;

  // Only Delivered Orders Can Be Returned

  if (order.orderStatus !== "delivered") {
    return false;
  }

  // Prevent Multiple Return Requests

  if (order.returnRequest?.status !== "none") {
    return false;
  }

  // Validate Delivery Date

  if (!order.deliveredAt) {
    return false;
  }

  const deliveredTime = new Date(order.deliveredAt).getTime();

  const currentTime = Date.now();

  if (!Number.isFinite(deliveredTime) || deliveredTime > currentTime) {
    return false;
  }

  // Calculate Return Deadline

  const returnDeadline = deliveredTime + RETURN_WINDOW_MS;

  // Check Return Window

  return currentTime <= returnDeadline;
};
