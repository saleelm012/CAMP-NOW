import { useState, useEffect } from "react";

import {
  getWalletBalance,
  getWalletTransactions,
} from "../services/walletService";

const LIMIT = 10;

const VALID_TYPES = ["", "credit", "debit"];

const useWallet = () => {
  // Wallet State

  const [wallet, setWallet] = useState(null);

  const [walletLoading, setWalletLoading] = useState(true);

  const [walletError, setWalletError] = useState("");

  // Transaction State

  const [transactions, setTransactions] = useState([]);

  const [transactionsLoading, setTransactionsLoading] = useState(true);

  const [transactionsError, setTransactionsError] = useState("");

  // Pagination State

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalTransactions: 0,
    limit: LIMIT,
  });

  // Transaction Type Filter

  const [type, setType] = useState("");

  // Refresh State

  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch Wallet Balance

  useEffect(() => {
    let active = true;

    const fetchWallet = async () => {
      setWalletLoading(true);

      setWalletError("");

      try {
        const response = await getWalletBalance();

        if (!active) return;

        if (!response?.wallet) {
          throw new Error("Invalid wallet response");
        }

        setWallet(response.wallet);
      } catch (error) {
        if (!active) return;

        setWalletError(
          error.response?.data?.message || "Unable to retrieve wallet balance",
        );
      } finally {
        if (active) {
          setWalletLoading(false);
        }
      }
    };

    fetchWallet();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  // Fetch Wallet Transactions

  useEffect(() => {
    let active = true;

    const fetchTransactions = async () => {
      setTransactionsLoading(true);

      setTransactionsError("");

      try {
        const response = await getWalletTransactions({
          page,
          limit: LIMIT,
          type,
        });

        if (!active) return;

        if (!Array.isArray(response?.transactions) || !response?.pagination) {
          throw new Error("Invalid transaction response");
        }

        setTransactions(response.transactions);

        setPagination(response.pagination);
      } catch (error) {
        if (!active) return;

        setTransactions([]);

        setTransactionsError(
          error.response?.data?.message ||
            "Unable to retrieve wallet transactions",
        );
      } finally {
        if (active) {
          setTransactionsLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      active = false;
    };
  }, [page, type, refreshKey]);

  // Change Transaction Page

  const changePage = (nextPage) => {
    if (
      transactionsLoading ||
      !Number.isInteger(nextPage) ||
      nextPage < 1 ||
      nextPage > pagination.totalPages
    ) {
      return;
    }

    setPage(nextPage);
  };

  // Change Transaction Type

  const changeType = (nextType) => {
    if (!VALID_TYPES.includes(nextType)) {
      return;
    }

    setType(nextType);

    setPage(1);
  };

  // Refresh Wallet and Transactions

  const refreshWallet = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
    wallet,
    walletLoading,
    walletError,

    transactions,
    transactionsLoading,
    transactionsError,

    pagination,
    type,

    changePage,
    changeType,
    refreshWallet,
  };
};

export default useWallet;
