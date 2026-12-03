import { useState, useEffect, useRef, useCallback } from "react";
import { getCustomerProducts } from "../services/productService";

const LIMIT = 12;

const useProducts = ({
  search = "",
  category = "",
  minPrice = null,
  maxPrice = null,
  sort = "latest",
} = {}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalProducts: 0,
    limit: LIMIT,
  });

  const [refreshKey, setRefreshKey] = useState(0);

  const requestIdRef = useRef(0);
  const fetchingRef = useRef(false);

  const fetchProducts = useCallback(
    async (page, append = false) => {
      if (append && fetchingRef.current) return;

      const requestId = ++requestIdRef.current;

      fetchingRef.current = true;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setLoadingMore(false);
        setProducts([]);

        setPagination({
          currentPage: 0,
          totalPages: 0,
          totalProducts: 0,
          limit: LIMIT,
        });
      }

      setError("");

      try {
        const params = {
          page,
          limit: LIMIT,
          sort,
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (category) {
          params.category = category;
        }

        if (minPrice !== null && minPrice !== "") {
          params.minPrice = minPrice;
        }

        if (maxPrice !== null && maxPrice !== "") {
          params.maxPrice = maxPrice;
        }

        const data = await getCustomerProducts(params);

        if (requestId !== requestIdRef.current) return;

        if (!Array.isArray(data.products) || !data.pagination) {
          throw new Error("Invalid product response");
        }

        if (append) {
          setProducts((previousProducts) => {
            const productMap = new Map(
              previousProducts.map((product) => [product._id, product]),
            );

            data.products.forEach((product) => {
              productMap.set(product._id, product);
            });

            return Array.from(productMap.values());
          });
        } else {
          setProducts(data.products);
        }

        setPagination(data.pagination);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;

        setError(error.response?.data?.message || "Failed to fetch products");
      } finally {
        if (requestId === requestIdRef.current) {
          fetchingRef.current = false;

          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search, category, minPrice, maxPrice, sort],
  );

  useEffect(() => {
    fetchProducts(1);

    return () => {
      requestIdRef.current++;
      fetchingRef.current = false;
    };
  }, [fetchProducts, refreshKey]);

  const hasMore = pagination.currentPage < pagination.totalPages;

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore || error || fetchingRef.current) {
      return;
    }

    fetchProducts(pagination.currentPage + 1, true);
  }, [
    loading,
    loadingMore,
    hasMore,
    error,
    pagination.currentPage,
    fetchProducts,
  ]);

  const retry = () => {
    if (fetchingRef.current) return;

    if (pagination.currentPage > 0) {
      fetchProducts(pagination.currentPage + 1, true);
    } else {
      setRefreshKey((previous) => previous + 1);
    }
  };

  const refreshProducts = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
    products,
    loading,
    loadingMore,
    error,
    pagination,
    hasMore,
    loadMore,
    retry,
    refreshProducts,
  };
};

export default useProducts;
