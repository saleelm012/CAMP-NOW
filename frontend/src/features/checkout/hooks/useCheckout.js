import { useState, useEffect, useCallback, useRef } from "react";

import { getCheckoutSummary } from "../services/checkoutService";

const VALID_PAYMENT_METHODS = ["COD", "RAZORPAY", "WALLET"];

const useCheckout = () => {
  const [checkout, setCheckout] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [checkoutAddressId, setCheckoutAddressId] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState("COD");

  const requestIdRef = useRef(0);

  // Fetch Checkout Summary

  const fetchCheckout = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError("");
    setCheckout(null);
    setCheckoutAddressId(null);

    try {
      const response = await getCheckoutSummary(selectedAddressId);

      if (requestId !== requestIdRef.current) return;

      setCheckout(response.checkout);

      setCheckoutAddressId(selectedAddressId);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;

      setCheckout(null);
      setCheckoutAddressId(null);

      setError(
        error.response?.data?.message || "Failed to load checkout summary",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [selectedAddressId]);

  // Fetch Checkout on Mount and Address Change

  useEffect(() => {
    fetchCheckout();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchCheckout]);

  // Select Delivery Address

  const selectAddress = useCallback((addressId) => {
    setSelectedAddressId(addressId);
  }, []);

  // Select Payment Method

  const selectPaymentMethod = useCallback((method) => {
    if (!VALID_PAYMENT_METHODS.includes(method)) {
      return;
    }

    setPaymentMethod(method);
  }, []);

  // Check Checkout Readiness

  const canPlaceOrder = Boolean(
    !loading &&
    !error &&
    checkout?.items?.length &&
    checkout?.deliveryAddress &&
    selectedAddressId &&
    checkoutAddressId === selectedAddressId &&
    VALID_PAYMENT_METHODS.includes(paymentMethod),
  );

  return {
    checkout,
    loading,
    error,

    selectedAddressId,
    selectAddress,

    paymentMethod,
    selectPaymentMethod,

    canPlaceOrder,

    refreshCheckout: fetchCheckout,
  };
};

export default useCheckout;
