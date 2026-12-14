import { useState, useEffect, useCallback, useRef } from "react";

import { getActiveReservation } from "../../orders/services/orderService";

const useActiveReservation = (userId) => {
  const [reservation, setReservation] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const requestIdRef = useRef(0);

  // Fetch Active Reservation

  const refreshReservation = useCallback(async () => {
    if (!userId) return null;

    const requestId = ++requestIdRef.current;

    setLoading(true);

    setError("");

    try {
      const response = await getActiveReservation();

      // Ignore Outdated Responses

      if (requestId !== requestIdRef.current) {
        return null;
      }

      // Active Reservation Found

      if (response?.found === true && response.order?._id) {
        setReservation(response);

        return response;
      }

      // No Active Reservation

      if (response?.found === false) {
        setReservation(null);

        return response;
      }

      throw new Error("Invalid reservation response");
    } catch (err) {
      if (requestId !== requestIdRef.current) {
        return null;
      }

      setError(
        err.response?.data?.message || "Unable to check your pending payment.",
      );

      return null;
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [userId]);

  // Load Reservation On Mount

  useEffect(() => {
    setReservation(null);

    setError("");

    setLoading(true);

    if (userId) {
      refreshReservation();
    }

    return () => {
      requestIdRef.current += 1;
    };
  }, [userId, refreshReservation]);

  return {
    reservation,

    loading,

    error,

    hasActiveReservation: Boolean(reservation?.found),

    refreshReservation,
  };
};

export default useActiveReservation;
