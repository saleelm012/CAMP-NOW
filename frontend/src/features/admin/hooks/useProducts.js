import { useState, useEffect, useCallback, useRef } from "react";

import {
  getProducts,
  deleteProduct,
  restoreProduct,
} from "../services/productService";

import { useNotification } from "../../../context/NotificationContext";

const useProducts = () => {
  const { showNotification } = useNotification();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Deleted products tab state

  const [showDeleted, setShowDeleted] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalProducts: 0,
    limit: 10,
  });

  const actionRef = useRef(false);

  useEffect(() => {
    let ignore = false;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getProducts({
          page,
          limit: 10,
          search,
          isDeleted: showDeleted,
        });

        if (ignore) return;

        // Validate API response

        if (
          !Array.isArray(data?.products) ||
          !data?.pagination ||
          !Number.isSafeInteger(data.pagination.totalProducts) ||
          !Number.isSafeInteger(data.pagination.totalPages) ||
          !Number.isSafeInteger(data.pagination.currentPage) ||
          !Number.isSafeInteger(data.pagination.limit)
        ) {
          console.error("Invalid product API response:", data);

          throw new Error("Invalid product API response");
        }

        // Adjust page after deletion

        if (page > 1 && page > data.pagination.totalPages) {
          setPage(Math.max(1, data.pagination.totalPages));

          return;
        }

        setProducts(data.products);
        setPagination(data.pagination);
      } catch (error) {
        if (!ignore) {
          setProducts([]);

          setPagination({
            currentPage: 1,
            totalPages: 0,
            totalProducts: 0,
            limit: 10,
          });

          setError(
            error.response?.data?.message ||
              error.message ||
              "Failed to fetch products",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      ignore = true;
    };
  }, [page, search, refreshKey, showDeleted]);

  // Refresh product listing

  const refreshProducts = useCallback(() => {
    setLoading(true);

    setRefreshKey((previous) => previous + 1);
  }, []);

  // Search products

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // Clear search

  const clearSearch = () => {
    setSearch("");
    setPage(1);
  };

  // Switch between normal and deleted products

  const handleTabChange = (deleted) => {
    if (actionRef.current || deleted === showDeleted) return;

    setLoading(true);
    setProducts([]);
    setError("");

    setShowDeleted(deleted);
    setSearch("");
    setPage(1);

    setPagination({
      currentPage: 1,
      totalPages: 0,
      totalProducts: 0,
      limit: 10,
    });
  };

  // Soft delete product

  const removeProduct = async (id) => {
    if (actionRef.current || showDeleted) return false;

    actionRef.current = true;
    setActionLoading(true);

    try {
      const data = await deleteProduct(id);

      showNotification(
        data.message || "Product deleted successfully",
        "success",
      );

      refreshProducts();

      return true;
    } catch (error) {
      showNotification(
        error.response?.data?.message || "Failed to delete product",
        "error",
      );

      return false;
    } finally {
      actionRef.current = false;
      setActionLoading(false);
    }
  };

  // Restore deleted product

  const restoreDeletedProduct = async (id) => {
    if (actionRef.current || !showDeleted) return false;

    actionRef.current = true;
    setActionLoading(true);

    try {
      const data = await restoreProduct(id);

      showNotification(
        data.message || "Product restored successfully",
        "success",
      );

      refreshProducts();

      return true;
    } catch (error) {
      showNotification(
        error.response?.data?.message || "Failed to restore product",
        "error",
      );

      return false;
    } finally {
      actionRef.current = false;
      setActionLoading(false);
    }
  };

  return {
    products,
    loading,
    actionLoading,
    error,
    search,
    page,
    pagination,
    showDeleted,
    setPage,
    handleSearch,
    clearSearch,
    handleTabChange,
    refreshProducts,
    removeProduct,
    restoreDeletedProduct,
  };
};

export default useProducts;
