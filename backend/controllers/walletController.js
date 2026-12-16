import { getOrCreateWallet } from "../services/wallet/walletService.js";

import { getWalletTransactions } from "../services/wallet/walletTransactionService.js";

// Get Wallet Balance

export const getWalletBalance = async (req, res) => {
  try {
    const userId = req.user._id;

    const wallet = await getOrCreateWallet({ userId });

    return res.status(200).json({
      wallet: {
        _id: wallet._id,
        balance: wallet.balance,
        currency: wallet.currency,
      },
    });
  } catch (error) {
    console.error("Get wallet balance error:", error);

    return res.status(500).json({
      message: "Unable to retrieve wallet balance",
    });
  }
};

// Get Wallet Transaction History

export const getWalletHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const { page, limit, type } = req.query;

    const result = await getWalletTransactions({
      userId,
      page,
      limit,
      type,
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error("Get wallet history error:", error);

    return res.status(500).json({
      message: "Unable to retrieve wallet transactions",
    });
  }
};
