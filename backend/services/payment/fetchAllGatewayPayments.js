export const fetchAllGatewayPayments = async (fetchOrderPayments, orderId) => {
  const PAGE_SIZE = 100;
  const MAX_PAGES = 10;

  const allPayments = [];

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const response = await fetchOrderPayments(orderId, {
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
      throw new Error("Gateway payment history could not be verified");
    }

    allPayments.push(...response.items);

    if (response.items.length < PAGE_SIZE) {
      return allPayments;
    }
  }

  throw new Error("Gateway payment history exceeds the recovery safety limit");
};
