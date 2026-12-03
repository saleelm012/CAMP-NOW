import { useEffect, useState } from "react";

import { getCustomerCategories } from "../services/categoryService";

const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const fetchCategories = async () => {
      try {
        const data = await getCustomerCategories();

        if (ignore) return;

        if (!Array.isArray(data?.categories)) {
          throw new Error("Invalid category response");
        }

        setCategories(data.categories);
        setError("");
      } catch (error) {
        if (ignore) return;

        setCategories([]);

        setError(error.response?.data?.message || "Failed to fetch categories");
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const refreshCategories = () => {
    setLoading(true);
    setError("");
    setRefreshKey((prev) => prev + 1);
  };

  return {
    categories,
    loading,
    error,
    refreshCategories,
  };
};

export default useCategories;
