import Wallet from "../../models/Wallet.js";
import WalletTransaction from "../../models/WalletTransaction.js";

import { getOrCreateWallet } from "./walletService.js";

import {
  WALLET_TRANSACTION_TYPE,
  WALLET_TRANSACTION_SOURCE,
} from "../../constants/walletConstants.js";

import { isProductionStoreCreditEnabled } from "../../config/storeCredit.js";

export const creditWallet = async ({
  userId,
  amount,
  source,
  orderId = null,
  referenceId,
  description,
  session,
}) => {
  // Require Active Transaction

  if (!session?.inTransaction()) {
    throw new Error("Active database transaction required");
  }

  // Validate Amount

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Invalid wallet credit amount");
  }

  // Validate Credit Source

  if (
    ![
      WALLET_TRANSACTION_SOURCE.REFUND,
      WALLET_TRANSACTION_SOURCE.REFERRAL,
    ].includes(source)
  ) {
    throw new Error("Invalid wallet credit source");
  }

  // Validate Production Credit Source

  if (isProductionStoreCreditEnabled()) {
    if (source !== WALLET_TRANSACTION_SOURCE.REFUND || !orderId) {
      throw new Error("Production wallet requires an eligible order refund");
    }
  }

  // Validate Reference ID

  if (typeof referenceId !== "string" || !referenceId.trim()) {
    throw new Error("Invalid transaction reference");
  }

  referenceId = referenceId.trim();

  // Prevent Duplicate Credit

  const existingTransaction = await WalletTransaction.findOne({
    referenceId,
  })
    .session(session)
    .lean();

  if (existingTransaction) {
    if (
      String(existingTransaction.user) !== String(userId) ||
      existingTransaction.amount !== amount ||
      existingTransaction.source !== source ||
      existingTransaction.type !== WALLET_TRANSACTION_TYPE.CREDIT ||
      String(existingTransaction.order ?? "") !== String(orderId ?? "")
    ) {
      throw new Error("Wallet transaction reference conflict");
    }

    return {
      alreadyProcessed: true,
      transaction: existingTransaction,
    };
  }

  // Get or Create Wallet

  const wallet = await getOrCreateWallet({
    userId,
    session,
  });

  // Prevent Balance Overflow

  if (!Number.isSafeInteger(wallet.balance + amount)) {
    throw new Error("Wallet balance limit exceeded");
  }

  // Atomically Increase Balance

  const updatedWallet = await Wallet.findOneAndUpdate(
    {
      _id: wallet._id,
      user: userId,
      balance: wallet.balance,
    },
    {
      $inc: {
        balance: amount,
        __v: 1,
      },
    },
    {
      returnDocument: "after",
      session,
    },
  ).lean();

  if (!updatedWallet) {
    throw new Error("Unable to update wallet balance");
  }

  // Record Wallet Transaction

  const [transaction] = await WalletTransaction.create(
    [
      {
        wallet: wallet._id,
        user: userId,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
        amount,
        source,
        order: orderId,
        referenceId,
        balanceBefore: wallet.balance,
        balanceAfter: updatedWallet.balance,
        description,
      },
    ],
    { session },
  );

  return {
    alreadyProcessed: false,
    wallet: updatedWallet,
    transaction,
  };
};
