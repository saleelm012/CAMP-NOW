import { useState, useEffect } from "react";
import { getProductDetails } from "../services/productService";

function useProductDetails(productId) {
  const [product, setProduct] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [isUnavailable, setIsUnavailable] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const fetchProduct = async () => {
      setLoading(true);
      setProduct(null);
      setError("");
      setIsUnavailable(false);

      try {
        const data = await getProductDetails(productId);

        if (ignore) return;

        if (!data?.product) {
          throw new Error("Invalid product response");
        }

        setProduct(data.product);
      } catch (error) {
        if (ignore) return;

        const status = error.response?.status;

        if (status === 404 || status === 400) {
          setIsUnavailable(true);
        }

        setError(
          error.response?.data?.message || "Failed to fetch product details",
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      ignore = true;
    };
  }, [productId, refreshKey]);

  const retry = () => {
    setRefreshKey((previous) => previous + 1);
  };

  return {
    product,
    loading,
    error,
    isUnavailable,
    retry,
  };
}

export default useProductDetails;
