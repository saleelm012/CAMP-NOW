import { useState, useEffect, useCallback, useRef } from "react";

import { getOrderDetails } from "../services/orderService";

const useOrderDetails = (userId, orderId) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const requestIdRef = useRef(0);

  // Fetch Order Details

  const fetchOrderDetails = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!userId || !orderId) {
      setOrder(null);
      setError("Order information unavailable.");
      setLoading(false);

      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await getOrderDetails(orderId);

      // Ignore outdated responses

      if (requestId !== requestIdRef.current) return;

      setOrder(response.order);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setError(
        err.response?.data?.message || "Unable to retrieve order details.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [userId, orderId]);

  // Load Order Details

  useEffect(() => {
    fetchOrderDetails();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchOrderDetails, refreshKey]);

  // Refresh Order Details

  const refreshOrder = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return {
    order,
    loading,
    error,
    refreshOrder,
  };
};

export default useOrderDetails;
