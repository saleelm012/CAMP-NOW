import { ORDER_TRACKING_STEPS } from "../constants/orderTrackingConstants";

// Get Status History Date

const getStatusDate = (statusHistory, status) => {
  const historyEntry = statusHistory.find((entry) => entry?.status === status);

  return historyEntry?.changedAt || null;
};

// Get Tracking Stage Date

const getStepDate = (order, statusHistory, status) => {
  const changedAt = getStatusDate(statusHistory, status);

  if (changedAt) return changedAt;

  if (status === "pending") {
    return order.createdAt || null;
  }

  if (status === "delivered") {
    return order.deliveredAt || null;
  }

  if (status === "cancelled") {
    return order.cancellation?.cancelledAt || null;
  }

  if (status === "returned") {
    return order.returnRequest?.completedAt || null;
  }

  return null;
};

// Generate Cancelled Order Tracking

const getCancelledTrackingSteps = (order, statusHistory) => {
  const reachedSteps = ORDER_TRACKING_STEPS.filter(
    (step) =>
      step.status === "pending" ||
      statusHistory.some((entry) => entry?.status === step.status),
  );

  const completedSteps = reachedSteps.map((step) => ({
    ...step,
    isCompleted: true,
    isCurrent: false,
    isUpcoming: false,
    changedAt: getStepDate(order, statusHistory, step.status),
  }));

  return [
    ...completedSteps,

    {
      status: "cancelled",
      label: "Order Cancelled",
      description: "This order has been cancelled.",
      isCompleted: false,
      isCurrent: true,
      isUpcoming: false,
      changedAt: getStepDate(order, statusHistory, "cancelled"),
    },
  ];
};

// Generate Returned Order Tracking

const getReturnedTrackingSteps = (order, statusHistory) => {
  const completedSteps = ORDER_TRACKING_STEPS.map((step) => ({
    ...step,
    isCompleted: true,
    isCurrent: false,
    isUpcoming: false,
    changedAt: getStepDate(order, statusHistory, step.status),
  }));

  return [
    ...completedSteps,

    {
      status: "returned",
      label: "Order Returned",
      description: "The order return has been completed.",
      isCompleted: false,
      isCurrent: true,
      isUpcoming: false,
      changedAt: getStepDate(order, statusHistory, "returned"),
    },
  ];
};

// Generate Order Tracking Steps

export const getOrderTrackingSteps = (order) => {
  if (!order) return [];

  const statusHistory = Array.isArray(order.statusHistory)
    ? order.statusHistory
    : [];

  // Cancelled Order

  if (order.orderStatus === "cancelled") {
    return getCancelledTrackingSteps(order, statusHistory);
  }

  // Returned Order

  if (order.orderStatus === "returned") {
    return getReturnedTrackingSteps(order, statusHistory);
  }

  // Normal Order Lifecycle

  const currentStepIndex = ORDER_TRACKING_STEPS.findIndex(
    (step) => step.status === order.orderStatus,
  );

  if (currentStepIndex === -1) {
    return [];
  }

  return ORDER_TRACKING_STEPS.map((step, index) => {
    const isCompleted = index < currentStepIndex;

    const isCurrent = index === currentStepIndex;

    const isUpcoming = index > currentStepIndex;

    return {
      ...step,
      isCompleted,
      isCurrent,
      isUpcoming,
      changedAt: isUpcoming
        ? null
        : getStepDate(order, statusHistory, step.status),
    };
  });
};
