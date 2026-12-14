import { useState, useEffect, useRef, useCallback } from "react";

import { getMyOrders } from "../services/orderService";
import useDebounce from "./useDebounce";

const LIMIT = 10;

const useMyOrders = (userId) => {
  // Order States

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // Filter States

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [sort, setSort] = useState("latest");

  // Debounced Search

  const debouncedSearch = useDebounce(search, 400);

  const isSearchPending = search !== debouncedSearch;

  // Pagination States

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalOrders: 0,
    limit: LIMIT,
  });

  // Refresh State

  const [refreshKey, setRefreshKey] = useState(0);

  // Request Tracking

  const requestIdRef = useRef(0);

  // Fetch Customer Orders

  const fetchOrders = useCallback(async () => {
    if (!userId || isSearchPending) return;

    const requestId = ++requestIdRef.current;

    setLoading(true);

    setError("");

    setOrders([]);

    try {
      const response = await getMyOrders({
        page,
        limit: LIMIT,
        search: debouncedSearch,
        status,
        sort,
      });

      // Ignore Outdated Requests

      if (requestId !== requestIdRef.current) return;

      // Update Orders

      setOrders(response.orders);

      setPagination(response.pagination);

      // Synchronize Backend Page

      if (response.pagination.currentPage !== page) {
        setPage(response.pagination.currentPage);
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setError(
        err.response?.data?.message || "Unable to retrieve your orders.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [userId, page, debouncedSearch, isSearchPending, status, sort]);

  // Fetch Orders When Dependencies Change

  useEffect(() => {
    fetchOrders();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchOrders, refreshKey]);

  // Handle Search

  const handleSearch = (value) => {
    setSearch(value);

    setPage(1);
  };

  // Handle Status Filter

  const handleStatusChange = (value) => {
    setStatus(value);

    setPage(1);
  };

  // Handle Sorting

  const handleSortChange = (value) => {
    setSort(value);

    setPage(1);
  };

  // Handle Pagination

  const handlePageChange = (newPage) => {
    if (
      loading ||
      isSearchPending ||
      !Number.isSafeInteger(newPage) ||
      newPage < 1 ||
      newPage > pagination.totalPages
    ) {
      return;
    }

    setPage(newPage);
  };

  // Clear All Filters

  const clearFilters = () => {
    setSearch("");

    setStatus("");

    setSort("latest");

    setPage(1);
  };

  // Refresh Orders

  const refreshOrders = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return {
    orders,
    loading: loading || isSearchPending,
    error,

    search,
    status,
    sort,

    pagination,

    handleSearch,
    handleStatusChange,
    handleSortChange,
    handlePageChange,

    clearFilters,
    refreshOrders,
  };
};

export default useMyOrders;
