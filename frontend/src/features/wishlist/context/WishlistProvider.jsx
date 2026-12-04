import { useState, useEffect, useRef } from "react";
import WishlistContext from "./WishlistContext";

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../services/wishlistService";

import { useNotification } from "../../../context/NotificationContext";

function WishlistProvider({ children }) {
  console.log("WishlistProvider mounted");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const actionRef = useRef(false);
  const mountedRef = useRef(false);

  const { showNotification } = useNotification();

  // Track Provider Lifecycle

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Fetch Wishlist

  useEffect(() => {
    let ignore = false;

    const fetchWishlist = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getWishlist();

        if (ignore) return;

        if (!Array.isArray(data.products)) {
          throw new Error("Invalid wishlist response");
        }

        setProducts(data.products);
      } catch (error) {
        if (ignore) return;

        setError(error.response?.data?.message || "Failed to fetch wishlist");
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchWishlist();

    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  // Refresh Wishlist

  const refreshWishlist = () => {
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  // Check Product Wishlist Status

  const isWishlisted = (productId) => {
    return products.some((product) => product._id === productId);
  };

  // Wishlist Count

  const wishlistCount = products.length;

  // Common Wishlist Action Handler

  const executeAction = async (action, successMessage) => {
    if (actionRef.current || loading || error) {
      return false;
    }

    actionRef.current = true;
    setActionLoading(true);

    try {
      const data = await action();

      if (!mountedRef.current) return false;

      showNotification(data.message || successMessage, "success");

      refreshWishlist();

      return true;
    } catch (error) {
      if (!mountedRef.current) return false;

      showNotification(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
        "error",
      );

      refreshWishlist();

      return false;
    } finally {
      actionRef.current = false;

      if (mountedRef.current) {
        setActionLoading(false);
      }
    }
  };

  // Add Product

  const addProduct = (productId) => {
    return executeAction(
      () => addToWishlist(productId),
      "Product added to wishlist",
    );
  };

  // Remove Product

  const removeProduct = (productId) => {
    return executeAction(
      () => removeFromWishlist(productId),
      "Product removed from wishlist",
    );
  };

  // Toggle Wishlist

  const toggleWishlist = (productId) => {
    if (isWishlisted(productId)) {
      return removeProduct(productId);
    }

    return addProduct(productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        products,
        loading,
        error,
        actionLoading,
        wishlistCount,
        isWishlisted,
        addProduct,
        removeProduct,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export default WishlistProvider;
