import { useState, useEffect, useRef, useCallback } from "react";
import { getCustomerProducts } from "../services/productService";

const DEFAULT_LIMIT = 12;

const useProducts = ({
  search = "",
  category = "",
  minPrice = null,
  maxPrice = null,
  sort = "latest",
  initialPage = 1,
  limit = DEFAULT_LIMIT,
} = {}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalProducts: 0,
    limit,
  });

  const [refreshKey, setRefreshKey] = useState(0);

  const requestIdRef = useRef(0);
  const requestedPageRef = useRef(initialPage);

  // Initial Filters and Page

  const previousFiltersRef = useRef({
    search,
    category,
    minPrice,
    maxPrice,
    sort,
    limit,
  });

  // Fetch Products

  const fetchProducts = useCallback(
    async (page = 1) => {
      const requestId = ++requestIdRef.current;

      requestedPageRef.current = page;

      setLoading(true);
      setError("");

      try {
        const params = {
          page,
          limit,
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

        // Adjust Page If It No Longer Exists

        if (page > 1 && page > data.pagination.totalPages) {
          return fetchProducts(Math.max(1, data.pagination.totalPages));
        }

        setProducts(data.products);
        setPagination(data.pagination);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;

        setError(
          error.response?.data?.message ||
            error.message ||
            "Failed to fetch products",
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [search, category, minPrice, maxPrice, sort, limit],
  );

  // Initial Fetch, Filter Changes and Refresh

  useEffect(() => {
    const previousFilters = previousFiltersRef.current;

    const filtersChanged =
      previousFilters.search !== search ||
      previousFilters.category !== category ||
      previousFilters.minPrice !== minPrice ||
      previousFilters.maxPrice !== maxPrice ||
      previousFilters.sort !== sort ||
      previousFilters.limit !== limit;

    previousFiltersRef.current = {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      limit,
    };

    const pageToFetch = filtersChanged ? 1 : requestedPageRef.current;

    setProducts([]);

    setPagination({
      currentPage: 0,
      totalPages: 0,
      totalProducts: 0,
      limit,
    });

    fetchProducts(pageToFetch);

    return () => {
      requestIdRef.current++;
    };
  }, [
    fetchProducts,
    refreshKey,
    search,
    category,
    minPrice,
    maxPrice,
    sort,
    limit,
  ]);

  // Change Page

  const changePage = useCallback(
    (page) => {
      if (
        !Number.isInteger(page) ||
        page < 1 ||
        page > pagination.totalPages ||
        page === pagination.currentPage ||
        loading
      ) {
        return;
      }

      fetchProducts(page);
    },
    [pagination.currentPage, pagination.totalPages, loading, fetchProducts],
  );

  // Retry Failed Request

  const retry = () => {
    if (loading) return;

    fetchProducts(requestedPageRef.current);
  };

  // Refresh Products

  const refreshProducts = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
    products,
    loading,
    error,
    pagination,
    changePage,
    retry,
    refreshProducts,
  };
};

export default useProducts;
