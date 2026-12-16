import mongoose from "mongoose";

import WalletTransaction from "../../models/WalletTransaction.js";

import {
  WALLET_TRANSACTION_TYPE,
  WALLET_PAGINATION,
} from "../../constants/walletConstants.js";

// Normalize Positive Integer

const getPositiveInteger = (value, fallback) => {
  if (typeof value !== "string" && typeof value !== "number") {
    return fallback;
  }

  const parsedValue = Number(value);

  return Number.isSafeInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback;
};

// Get Wallet Transactions

export const getWalletTransactions = async ({
  userId,
  page = 1,
  limit = WALLET_PAGINATION.DEFAULT_LIMIT,
  type = "",
}) => {
  // Validate User ID

  if (!mongoose.isObjectIdOrHexString(userId)) {
    const error = new Error("Invalid user ID");
    error.statusCode = 400;
    throw error;
  }

  // Normalize Pagination

  const currentPage = getPositiveInteger(page, 1);

  const pageLimit = Math.min(
    getPositiveInteger(limit, WALLET_PAGINATION.DEFAULT_LIMIT),
    WALLET_PAGINATION.MAX_LIMIT,
  );

  // Ownership Filter

  const filter = {
    user: userId,
  };

  // Filter Transaction Type

  if (Object.values(WALLET_TRANSACTION_TYPE).includes(type)) {
    filter.type = type;
  }

  // Count Matching Transactions

  const totalTransactions = await WalletTransaction.countDocuments(filter);

  const totalPages = Math.ceil(totalTransactions / pageLimit);

  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  // Calculate Pagination Offset

  const skip = (safePage - 1) * pageLimit;

  // Retrieve Transactions

  const transactions = await WalletTransaction.find(filter)
    .select(
      "_id type amount source order balanceBefore balanceAfter description createdAt",
    )
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(pageLimit)
    .lean();

  // Return Response

  return {
    transactions,

    pagination: {
      currentPage: safePage,
      totalPages,
      totalTransactions,
      limit: pageLimit,
    },
  };
};
