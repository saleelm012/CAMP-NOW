import { useState, useEffect } from "react";
import { getRelatedProducts } from "../services/productService";

function useRelatedProducts(productId) {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const fetchRelatedProducts = async () => {
      setLoading(true);
      setProducts([]);
      setError("");

      try {
        const data = await getRelatedProducts(productId);

        if (ignore) return;

        if (!Array.isArray(data?.products)) {
          throw new Error("Invalid related products response");
        }

        setProducts(data.products);
      } catch (error) {
        if (ignore) return;

        setError(
          error.response?.data?.message || "Failed to fetch related products",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchRelatedProducts();

    return () => {
      ignore = true;
    };
  }, [productId, refreshKey]);

  const retry = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
    products,
    loading,
    error,
    retry,
  };
}

export default useRelatedProducts;
