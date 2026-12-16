import Wallet from "../../models/Wallet.js";
import WalletTransaction from "../../models/WalletTransaction.js";

import { getOrCreateWallet } from "./walletService.js";

import {
  WALLET_TRANSACTION_TYPE,
  WALLET_TRANSACTION_SOURCE,
} from "../../constants/walletConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

// Debit Wallet Balance

export const debitWallet = async ({
  userId,
  amount,
  orderId,
  referenceId,
  description,
  session,
}) => {
  // Validate Active Transaction

  if (!session || !session.inTransaction()) {
    throw new Error("Active transaction is required");
  }

  // Validate Debit Amount

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid wallet debit amount");
  }

  // Validate Reference

  if (
    typeof referenceId !== "string" ||
    !referenceId.trim() ||
    !orderId
  ) {
    throw new Error("Invalid wallet debit reference");
  }

  const normalizedReferenceId = referenceId.trim();

  // Check Existing Wallet Transaction

  const existingTransaction = await WalletTransaction.findOne({
    referenceId: normalizedReferenceId,
  })
    .session(session)
    .lean();

  if (existingTransaction) {
    if (
      String(existingTransaction.user) !== String(userId) ||
      existingTransaction.amount !== amount ||
      existingTransaction.type !== WALLET_TRANSACTION_TYPE.DEBIT ||
      existingTransaction.source !== WALLET_TRANSACTION_SOURCE.PURCHASE ||
      String(existingTransaction.order) !== String(orderId)
    ) {
      throw new Error("Wallet transaction reference conflict");
    }

    return {
      alreadyProcessed: true,
      transaction: existingTransaction,
    };
  }

  // Get Customer Wallet

  const wallet = await getOrCreateWallet({
    userId,
    session,
  });

  // Validate Sufficient Balance

  if (wallet.balance < amount) {
    const error = new Error("Insufficient wallet balance");

    error.statusCode = 400;

    error.errorCode =
      ORDER_ERROR_CODES.INSUFFICIENT_WALLET_BALANCE;

    throw error;
  }

  // Atomically Debit Wallet Balance

  const updatedWallet = await Wallet.findOneAndUpdate(
    {
      _id: wallet._id,

      user: userId,

      balance: {
        $eq: wallet.balance,
        $gte: amount,
      },
    },
    {
      $inc: {
        balance: -amount,
        __v: 1,
      },
    },
    {
      returnDocument: "after",
      session,
    },
  ).lean();

  // Handle Concurrent Balance Changes

  if (!updatedWallet) {
    const error = new Error(
      "Wallet balance changed. Please retry",
    );

    error.statusCode = 409;

    error.errorCode =
      ORDER_ERROR_CODES.WALLET_BALANCE_CHANGED;

    throw error;
  }

  // Create Wallet Transaction Record

  const [transaction] = await WalletTransaction.create(
    [
      {
        wallet: wallet._id,

        user: userId,

        type: WALLET_TRANSACTION_TYPE.DEBIT,

        amount,

        source: WALLET_TRANSACTION_SOURCE.PURCHASE,

        order: orderId,

        referenceId: normalizedReferenceId,

        balanceBefore: wallet.balance,

        balanceAfter: updatedWallet.balance,

        description,
      },
    ],
    {
      session,
    },
  );

  // Return Debit Result

  return {
    alreadyProcessed: false,

    wallet: updatedWallet,

    transaction,
  };
};