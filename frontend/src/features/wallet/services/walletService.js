import api from "../../../axios/axios";

// Get Wallet Balance

export const getWalletBalance = async () => {
  const response = await api.get("/wallet");

  return response.data;
};

// Get Wallet Transactions

export const getWalletTransactions = async ({
  page = 1,
  limit = 10,
  type = "",
} = {}) => {
  const response = await api.get("/wallet/transactions", {
    params: {
      page,
      limit,
      ...(type && { type }),
    },
  });

  return response.data;
};
