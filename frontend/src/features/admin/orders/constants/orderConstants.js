export const ORDER_STATUS = Object.freeze({
  PENDING: "pending",
  CONFIRMED: "confirmed",
  SHIPPED: "shipped",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  RETURNED: "returned",
});

export const PAYMENT_STATUS = Object.freeze({
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUND_PENDING: "refund_pending",
  REFUNDED: "refunded",
  REFUND_FAILED: "refund_failed",
});

export const PAYMENT_METHOD = Object.freeze({
  COD: "COD",
  RAZORPAY: "RAZORPAY",
});

export const RETURN_STATUS = Object.freeze({
  NONE: "none",
  REQUESTED: "requested",
  APPROVED: "approved",
  REJECTED: "rejected",
  COMPLETED: "completed",
});

// Admin Order Status Transitions

export const ORDER_STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.PENDING]: Object.freeze([]),

  [ORDER_STATUS.CONFIRMED]: Object.freeze([
    ORDER_STATUS.SHIPPED,
  ]),

  [ORDER_STATUS.SHIPPED]: Object.freeze([
    ORDER_STATUS.OUT_FOR_DELIVERY,
  ]),

  [ORDER_STATUS.OUT_FOR_DELIVERY]: Object.freeze([
    ORDER_STATUS.DELIVERED,
  ]),

  [ORDER_STATUS.DELIVERED]: Object.freeze([]),

  [ORDER_STATUS.CANCELLED]: Object.freeze([]),

  [ORDER_STATUS.RETURNED]: Object.freeze([]),
});

// Format Status Label

export const formatStatusLabel = (status = "") => {
  if (!status) return "Unknown";

  return status
    .split("_")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
};

// Generate Filter Options

const createFilterOptions = (values, defaultLabel) => [
  {
    label: defaultLabel,
    value: "",
  },

  ...Object.values(values).map((value) => ({
    label: formatStatusLabel(value),
    value,
  })),
];

// Order Status Filter

export const ORDER_STATUS_OPTIONS = createFilterOptions(
  ORDER_STATUS,
  "All Order Statuses",
);

// Payment Status Filter

export const PAYMENT_STATUS_OPTIONS = createFilterOptions(
  PAYMENT_STATUS,
  "All Payment Statuses",
);

// Return Status Filter

export const RETURN_STATUS_OPTIONS = createFilterOptions(
  RETURN_STATUS,
  "All Return Statuses",
);

// Payment Method Filter

export const PAYMENT_METHOD_OPTIONS = [
  { label: "All Payment Methods", value: "" },
  { label: "Cash on Delivery", value: PAYMENT_METHOD.COD },
  { label: "Online Payment", value: PAYMENT_METHOD.RAZORPAY },
];

// Sorting Options

export const ORDER_SORT_OPTIONS = [
  { label: "Latest Orders", value: "latest" },
  { label: "Oldest Orders", value: "oldest" },
];

// Order Status Badge Styles

export const ORDER_STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",

  confirmed: "bg-blue-50 text-blue-700 border-blue-200",

  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",

  out_for_delivery:
    "bg-purple-50 text-purple-700 border-purple-200",

  delivered:
    "bg-emerald-50 text-emerald-700 border-emerald-200",

  cancelled: "bg-red-50 text-red-700 border-red-200",

  returned: "bg-orange-50 text-orange-700 border-orange-200",
};

// Payment Status Badge Styles

export const PAYMENT_STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",

  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",

  failed: "bg-red-50 text-red-700 border-red-200",

  cancelled: "bg-red-50 text-red-700 border-red-200",

  refund_pending:
    "bg-orange-50 text-orange-700 border-orange-200",

  refunded: "bg-blue-50 text-blue-700 border-blue-200",

  refund_failed: "bg-red-50 text-red-700 border-red-200",
};

// Default Badge Style

export const DEFAULT_STATUS_STYLE =
  "bg-gray-50 text-gray-700 border-gray-200";

// Default Pagination Limit

export const ADMIN_ORDERS_LIMIT = 10;