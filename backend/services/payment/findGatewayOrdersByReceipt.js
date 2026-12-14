import { getRazorpayClient } from "./razorpayClient.js";

const PAGE_SIZE = 100;
const MAX_PAGES = 10;

export const findGatewayOrdersByReceipt = async (receipt) => {
  if (typeof receipt !== "string" || !receipt.trim() || receipt.length > 40) {
    throw new Error("Invalid gateway receipt");
  }

  const gatewayClient = getRazorpayClient();
  const matchingOrders = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const response = await gatewayClient.fetchOrders({
      receipt,
      count: PAGE_SIZE,
      skip: page * PAGE_SIZE,
    });

    if (
      !response ||
      !Array.isArray(response.items) ||
      !Number.isSafeInteger(response.count) ||
      response.count < 0 ||
      response.count !== response.items.length
    ) {
      throw new Error("Gateway order history could not be verified");
    }

    for (const order of response.items) {
      if (order?.receipt === receipt) {
        matchingOrders.push(order);
      }
    }

    if (response.items.length < PAGE_SIZE) {
      return matchingOrders;
    }
  }

  throw new Error("Gateway order history exceeds the recovery safety limit");
};
