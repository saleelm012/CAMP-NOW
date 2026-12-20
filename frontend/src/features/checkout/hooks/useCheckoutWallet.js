import { useState, useEffect, useCallback, useMemo } from "react";

import { getWalletBalance } from "../../wallet/services/walletService";

const useCheckoutWallet = ({
  userId,
  totalAmount,
  walletPaymentEnabled = false,
} = {}) => {
  const [result, setResult] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const request = useMemo(
    () => walletPaymentEnabled && userId ? { userId, refreshKey } : null,
    [walletPaymentEnabled, userId, refreshKey],
  );

  const current = request && result?.request === request ? result : null;
  const loading = Boolean(request && !current);
  const wallet = current?.wallet ?? null;
  const error = current?.error ?? "";

  useEffect(() => {
    if (!request) return;
    let active = true;

    const fetchWallet = async () => {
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

        setResult({ request, wallet: { ...walletData, userId: request.userId } });
      } catch (error) {
        if (!active) return;
        setResult({
          request,
          error: error.response?.data?.message || error.message || "Failed to load wallet balance",
        });
      }
    };

    fetchWallet();

    return () => {
      active = false;
    };
  }, [request]);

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
    walletPaymentEnabled && !loading && !error && hasSufficientBalance,
  );

  // Refresh Wallet Balance

  const refreshWallet = useCallback(() => {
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

    walletPaymentEnabled,

    refreshWallet,
  };
};

export default useCheckoutWallet;
