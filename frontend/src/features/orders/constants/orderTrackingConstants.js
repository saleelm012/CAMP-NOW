export const ORDER_TRACKING_STEPS = Object.freeze([
  {
    status: "pending",
    label: "Order Placed",
    description: "Your order has been placed successfully.",
  },

  {
    status: "confirmed",
    label: "Order Confirmed",
    description: "Your order has been confirmed.",
  },

  {
    status: "shipped",
    label: "Shipped",
    description: "Your order has been shipped.",
  },

  {
    status: "out_for_delivery",
    label: "Out for Delivery",
    description: "Your order is on its way to you.",
  },

  {
    status: "delivered",
    label: "Delivered",
    description: "Your order has been delivered.",
  },
]);
