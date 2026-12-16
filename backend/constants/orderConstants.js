export const ORDER_STATUS = Object.freeze({
  PENDING: "pending",
  CONFIRMED: "confirmed",
  SHIPPED: "shipped",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  RETURNED: "returned",
});

export const PAYMENT_METHOD = Object.freeze({
  COD: "COD",
  RAZORPAY: "RAZORPAY",
  WALLET: "WALLET",
});

export const PAYMENT_STATUS = Object.freeze({
  PENDING: "pending",
  AUTHORIZED: "authorized",
  PAID: "paid",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUND_PENDING: "refund_pending",
  REFUNDED: "refunded",
  REFUND_FAILED: "refund_failed",
});

export const INVENTORY_STATUS = Object.freeze({
  PENDING: "pending",
  RESERVED: "reserved",
  DEDUCTED: "deducted",
  RELEASED: "released",
  RESTORED: "restored",
});

export const RETURN_STATUS = Object.freeze({
  NONE: "none",
  REQUESTED: "requested",
  APPROVED: "approved",
  REJECTED: "rejected",
  COMPLETED: "completed",
});

export const REFUND_STATUS = Object.freeze({
  NONE: "none",
  PENDING: "pending",
  PROCESSED: "processed",
  FAILED: "failed",
});

// Admin Delivery Status Transitions

export const ORDER_STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.PENDING]: Object.freeze([ORDER_STATUS.CONFIRMED]),

  [ORDER_STATUS.CONFIRMED]: Object.freeze([ORDER_STATUS.SHIPPED]),

  [ORDER_STATUS.SHIPPED]: Object.freeze([ORDER_STATUS.OUT_FOR_DELIVERY]),

  [ORDER_STATUS.OUT_FOR_DELIVERY]: Object.freeze([ORDER_STATUS.DELIVERED]),

  [ORDER_STATUS.DELIVERED]: Object.freeze([]),

  [ORDER_STATUS.CANCELLED]: Object.freeze([]),

  [ORDER_STATUS.RETURNED]: Object.freeze([]),
});

// Customer Cancellation Eligibility

export const CANCELLABLE_ORDER_STATUSES = Object.freeze([
  ORDER_STATUS.PENDING,
  ORDER_STATUS.CONFIRMED,
]);

// Customer Return Eligibility

export const RETURNABLE_ORDER_STATUSES = Object.freeze([
  ORDER_STATUS.DELIVERED,
]);

// Return Status Transitions

export const RETURN_STATUS_TRANSITIONS = Object.freeze({
  [RETURN_STATUS.NONE]: Object.freeze([RETURN_STATUS.REQUESTED]),

  [RETURN_STATUS.REQUESTED]: Object.freeze([
    RETURN_STATUS.APPROVED,
    RETURN_STATUS.REJECTED,
  ]),

  [RETURN_STATUS.APPROVED]: Object.freeze([RETURN_STATUS.COMPLETED]),

  [RETURN_STATUS.REJECTED]: Object.freeze([]),

  [RETURN_STATUS.COMPLETED]: Object.freeze([]),
});
