import { useState, useEffect, useCallback } from "react";

import { getAdminOrders } from "../../services/adminOrderService.js";

import { ADMIN_ORDERS_LIMIT } from "../constants/orderConstants.js";

const INITIAL_FILTERS = {
  search: "",
  orderStatus: "",
  paymentStatus: "",
  paymentMethod: "",
  returnStatus: "",
  sort: "latest",
};

const useAdminOrders = () => {
  // Orders State

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // Filters State

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
  });

  // Debounced Search

  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Pagination State

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalOrders: 0,
    limit: ADMIN_ORDERS_LIMIT,
  });

  // Refresh State

  const [refreshKey, setRefreshKey] = useState(0);

  // Search Debounce

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [filters.search]);

  // Fetch Admin Orders

  useEffect(() => {
    // Wait Until Search Debounce Completes

    if (filters.search.trim() !== debouncedSearch) {
      setLoading(true);
      return;
    }

    const controller = new AbortController();

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminOrders(
          {
            page,
            limit: ADMIN_ORDERS_LIMIT,
            search: debouncedSearch,
            orderStatus: filters.orderStatus,
            paymentStatus: filters.paymentStatus,
            paymentMethod: filters.paymentMethod,
            returnStatus: filters.returnStatus,
            sort: filters.sort,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;

        const totalPages = response.pagination.totalPages;

        // Handle Out-of-range Page

        if (page > Math.max(totalPages, 1)) {
          setPage(Math.max(totalPages, 1));
          return;
        }

        setOrders(response.orders);

        setPagination(response.pagination);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error.message || "Failed to fetch orders",
        );

        setOrders([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => controller.abort();
  }, [
    page,
    debouncedSearch,
    filters,
    refreshKey,
  ]);

  // Update Individual Filter

  const updateFilter = useCallback((name, value) => {
    if (!Object.hasOwn(INITIAL_FILTERS, name)) return;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPage(1);
  }, []);

  // Clear Search

  const clearSearch = useCallback(() => {
    setFilters((previous) => ({
      ...previous,
      search: "",
    }));

    setDebouncedSearch("");
    setPage(1);
  }, []);

  // Reset All Filters

  const resetFilters = useCallback(() => {
    setFilters({ ...INITIAL_FILTERS });

    setDebouncedSearch("");
    setPage(1);
  }, []);

  // Change Page

  const changePage = useCallback(
    (nextPage) => {
      if (
        loading ||
        !Number.isInteger(nextPage) ||
        nextPage < 1 ||
        nextPage > pagination.totalPages
      ) {
        return;
      }

      setPage(nextPage);
    },
    [loading, pagination.totalPages],
  );

  // Refresh Orders

  const refreshOrders = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  // Check Active Filters

  const hasActiveFilters = Object.keys(INITIAL_FILTERS).some(
    (key) => filters[key] !== INITIAL_FILTERS[key],
  );

  return {
    orders,
    loading,
    error,

    filters,
    updateFilter,
    clearSearch,
    resetFilters,
    hasActiveFilters,

    page,
    pagination,
    changePage,

    refreshOrders,
  };
};

export default useAdminOrders;