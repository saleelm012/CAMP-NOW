import { useState, useEffect, useCallback, useRef } from "react";

import { getAddresses } from "../../address/services/addressService";

const useCheckoutAddresses = () => {
  const [addresses, setAddresses] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const requestIdRef = useRef(0);

  // Fetch Customer Addresses

  const fetchAddresses = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError("");

    try {
      const response = await getAddresses();

      if (requestId !== requestIdRef.current) return;

      setAddresses(response.addresses);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;

      setAddresses([]);

      setError(
        error.response?.data?.message || "Failed to fetch delivery addresses",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Fetch Addresses on Mount

  useEffect(() => {
    fetchAddresses();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchAddresses]);

  // Find Default Address

  const defaultAddress =
    addresses.find((address) => address.isDefault) || addresses[0] || null;

  return {
    addresses,
    loading,
    error,
    defaultAddress,

    refreshAddresses: fetchAddresses,
  };
};

export default useCheckoutAddresses;
