import mongoose from "mongoose";

import Wallet from "../../models/Wallet.js";

import { WALLET_CURRENCY } from "../../constants/walletConstants.js";

export const getOrCreateWallet = async ({ userId, session = null }) => {
  // Validate User ID

  if (!mongoose.isObjectIdOrHexString(userId)) {
    const error = new Error("Invalid user ID");
    error.statusCode = 400;
    throw error;
  }

  // Get or Create Wallet

  const wallet = await Wallet.findOneAndUpdate(
    {
      user: userId,
    },
    {
      $setOnInsert: {
        user: userId,
        balance: 0,
        currency: WALLET_CURRENCY,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
      session,
    },
  ).lean();

  return wallet;
};
