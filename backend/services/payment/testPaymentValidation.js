import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
} from "../../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../../constants/paymentGatewayConstants.js";

const paymentError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const validateTestPaymentRecords = ({
  order,
  payment,
  userId,
  razorpayOrderId,
}) => {
  if (!order || !payment) {
    throw paymentError("Order or payment not found", 404);
  }

  if (
    String(order.user) !== String(userId) ||
    String(payment.user) !== String(userId) ||
    String(payment.order) !== String(order._id)
  ) {
    throw paymentError("Payment does not belong to this order", 403);
  }

  if (
    order.paymentMethod !== PAYMENT_METHOD.RAZORPAY ||
    payment.method !== PAYMENT_METHOD.RAZORPAY ||
    payment.providerMode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw paymentError("Invalid payment provider", 400);
  }

  if (
    payment.gatewayOrderStatus !== GATEWAY_ORDER_STATUS.CREATED ||
    !payment.razorpayOrderId ||
    payment.razorpayOrderId !== razorpayOrderId
  ) {
    throw paymentError("Gateway order mismatch", 409);
  }

  if (
    payment.status === PAYMENT_STATUS.PAID &&
    order.paymentStatus === PAYMENT_STATUS.PAID &&
    order.orderStatus === ORDER_STATUS.CONFIRMED &&
    order.inventoryStatus === INVENTORY_STATUS.DEDUCTED
  ) {
    return { alreadyVerified: true };
  }

  if (
    payment.status !== PAYMENT_STATUS.PENDING ||
    order.paymentStatus !== PAYMENT_STATUS.PENDING ||
    order.orderStatus !== ORDER_STATUS.PENDING ||
    order.inventoryStatus !== INVENTORY_STATUS.RESERVED
  ) {
    throw paymentError("Order is not eligible for payment confirmation", 409);
  }

  if (
    !(order.reservationExpiresAt instanceof Date) ||
    order.reservationExpiresAt.getTime() <= Date.now()
  ) {
    throw paymentError(
      "Order reservation has expired. Payment requires reconciliation.",
      409,
    );
  }

  return { alreadyVerified: false };
};

export const validateCapturedGatewayPayment = ({
  gatewayPayment,
  payment,
  razorpayOrderId,
  razorpayPaymentId,
}) => {
  if (
    !gatewayPayment ||
    gatewayPayment.id !== razorpayPaymentId ||
    gatewayPayment.order_id !== razorpayOrderId ||
    gatewayPayment.status !== "captured" ||
    gatewayPayment.captured !== true ||
    gatewayPayment.amount !== payment.amount ||
    gatewayPayment.currency !== payment.currency
  ) {
    throw paymentError("Gateway payment details could not be verified", 409);
  }

  return true;
};
