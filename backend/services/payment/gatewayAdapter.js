import { executeGatewayRequest } from "./gatewayRateLimiter.js";

export const createGatewayAdapter = (client) => {
  if (
    typeof client?.createOrder !== "function" ||
    typeof client?.fetchPayment !== "function" ||
    typeof client?.fetchOrders !== "function" ||
    typeof client?.fetchOrderPayments !== "function"
  ) {
    throw new Error("Invalid payment gateway client");
  }

  const adapter = {
    createOrder: async (orderData) =>
      executeGatewayRequest(() => client.createOrder(orderData)),

    fetchPayment: async (paymentId) =>
      executeGatewayRequest(() => client.fetchPayment(paymentId)),

    fetchOrders: async (options = {}) =>
      executeGatewayRequest(() => client.fetchOrders(options)),

    fetchOrderPayments: async (orderId, options = {}) =>
      executeGatewayRequest(() => client.fetchOrderPayments(orderId, options)),
  };

  if (typeof client.createRefund === "function") {
    adapter.createRefund = (...args) =>
      executeGatewayRequest(() => client.createRefund(...args));
  }

  if (typeof client.fetchRefund === "function") {
    adapter.fetchRefund = (...args) =>
      executeGatewayRequest(() => client.fetchRefund(...args));
  }

  return Object.freeze(adapter);
};
