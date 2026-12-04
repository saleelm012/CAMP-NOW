import { useState, useEffect, useRef, useCallback, useContext } from "react";

import CartContext from "./CartContext";
import WishlistContext from "../../wishlist/context/WishlistContext";

import {
  getCart as getCartRequest,
  addToCart as addToCartRequest,
  updateCartQuantity as updateCartQuantityRequest,
  removeCartItem as removeCartItemRequest,
  clearCart as clearCartRequest,
} from "../services/cartService";

import { useNotification } from "../../../context/NotificationContext";

// Initial Cart State

const initialCart = {
  items: [],
  totalItems: 0,
  totalQuantity: 0,
  subtotal: 0,
};

const CartProvider = ({ children }) => {
  const { showNotification } = useNotification();

  const { refreshWishlist } = useContext(WishlistContext);

  const [cart, setCart] = useState(initialCart);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const actionRef = useRef(false);
  const fetchingRef = useRef(true);
  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);

  // Fetch Customer Cart

  const fetchCart = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    fetchingRef.current = true;

    setLoading(true);
    setError("");

    try {
      const data = await getCartRequest();

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        return false;
      }

      if (
        !data ||
        !Array.isArray(data.items) ||
        !Number.isSafeInteger(data.totalItems) ||
        !Number.isSafeInteger(data.totalQuantity) ||
        !Number.isFinite(data.subtotal)
      ) {
        throw new Error("Invalid cart response");
      }

      setCart(data);

      return true;
    } catch (error) {
      if (!mountedRef.current || requestId !== requestIdRef.current) {
        return false;
      }

      setError(error.response?.data?.message || "Failed to load cart");

      return false;
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        fetchingRef.current = false;
        setLoading(false);
      }
    }
  }, []);

  // Initial Cart Fetch

  useEffect(() => {
    mountedRef.current = true;

    fetchCart();

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, [fetchCart]);

  // Refresh Cart

  const refreshCart = async () => {
    if (actionRef.current || fetchingRef.current) {
      return false;
    }

    return await fetchCart();
  };

  // Common Cart Mutation Handler

  const executeAction = async (action, successMessage, onSuccess) => {
    if (
      actionRef.current ||
      fetchingRef.current ||
      error ||
      !mountedRef.current
    ) {
      return false;
    }

    actionRef.current = true;
    setActionLoading(true);

    try {
      const data = await action();

      if (!mountedRef.current) {
        return false;
      }

      showNotification(data?.message || successMessage, "success");

      // Execute Optional Success Callback

      onSuccess?.();

      await fetchCart();

      return true;
    } catch (error) {
      if (!mountedRef.current) {
        return false;
      }

      showNotification(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
        "error",
      );

      await fetchCart();

      return false;
    } finally {
      actionRef.current = false;

      if (mountedRef.current) {
        setActionLoading(false);
      }
    }
  };

  // Add Product to Cart

  const addToCart = (productId, variantId, quantity = 1) => {
    return executeAction(
      () => addToCartRequest(productId, variantId, quantity),
      "Product added to cart successfully",
      refreshWishlist,
    );
  };

  // Update Cart Item Quantity

  const updateCartQuantity = (cartItemId, quantity) => {
    return executeAction(
      () => updateCartQuantityRequest(cartItemId, quantity),
      "Cart quantity updated successfully",
    );
  };

  // Remove Cart Item

  const removeCartItem = (cartItemId) => {
    return executeAction(
      () => removeCartItemRequest(cartItemId),
      "Product removed from cart successfully",
    );
  };

  // Clear Customer Cart

  const clearCart = () => {
    return executeAction(() => clearCartRequest(), "Cart cleared successfully");
  };

  // Derived Cart Count

  const cartCount = cart.totalQuantity;

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        loading,
        error,
        actionLoading,
        refreshCart,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
