import { useState, useEffect, useCallback } from "react";

import { getWalletBalance } from "../../wallet/services/walletService";

import { isSandboxPaymentEnabled } from "../../../config/sandboxPayment.js";

const WALLET_PAYMENT_ENABLED = isSandboxPaymentEnabled();

const useCheckoutWallet = ({ userId, totalAmount } = {}) => {
  const [wallet, setWallet] = useState(null);

  const [loading, setLoading] = useState(WALLET_PAYMENT_ENABLED);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch Wallet Balance

  useEffect(() => {
    if (!WALLET_PAYMENT_ENABLED || !userId) {
      setWallet(null);
      setLoading(false);
      setError("");
      return;
    }

    let active = true;

    const fetchWallet = async () => {
      setLoading(true);
      setError("");
      setWallet(null);

      try {
        const response = await getWalletBalance();

        if (!active) return;

        const walletData = response?.wallet;

        if (
          !walletData ||
          !Number.isSafeInteger(walletData.balance) ||
          walletData.balance < 0 ||
          walletData.currency !== "INR"
        ) {
          throw new Error("Invalid wallet response");
        }

        setWallet({
          ...walletData,
          userId,
        });
      } catch (error) {
        if (!active) return;

        setWallet(null);

        setError(
          error.response?.data?.message ||
            error.message ||
            "Failed to load wallet balance",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchWallet();

    return () => {
      active = false;
    };
  }, [userId, refreshKey]);

  // Validate Wallet Balance

  const hasValidWallet = Boolean(
    wallet &&
    wallet.userId === userId &&
    Number.isSafeInteger(wallet.balance) &&
    wallet.balance >= 0,
  );

  const balance = hasValidWallet ? wallet.balance : null;

  // Validate Order Amount

  const hasValidAmount = Number.isSafeInteger(totalAmount) && totalAmount > 0;

  // Check Sufficient Balance

  const hasSufficientBalance = Boolean(
    hasValidWallet && hasValidAmount && balance >= totalAmount,
  );

  // Calculate Remaining Balance

  const remainingBalance = hasSufficientBalance ? balance - totalAmount : null;

  // Calculate Insufficient Amount

  const insufficientAmount =
    hasValidWallet && hasValidAmount
      ? Math.max(0, totalAmount - balance)
      : null;

  // Check Wallet Payment Availability

  const canPayWithWallet = Boolean(
    WALLET_PAYMENT_ENABLED && !loading && !error && hasSufficientBalance,
  );

  // Refresh Wallet Balance

  const refreshWallet = useCallback(() => {
    setWallet(null);
    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  }, []);

  return {
    wallet,
    balance,
    loading,
    error,

    hasSufficientBalance,
    remainingBalance,
    insufficientAmount,

    canPayWithWallet,

    walletPaymentEnabled: WALLET_PAYMENT_ENABLED,

    refreshWallet,
  };
};

export default useCheckoutWallet;
