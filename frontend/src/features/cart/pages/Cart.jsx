import { useState } from "react";
import { ArrowLeft, RefreshCw, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import useCart from "../hooks/useCart";

import CartItemList from "../components/CartItemList";
import CartSummary from "../components/CartSummary";
import CartEmpty from "../components/CartEmpty";
import CartSkeleton from "../components/CartSkeleton";

import ConfirmationModal from "../components/common/ConfirmationModal";

const Cart = () => {
  const navigate = useNavigate();

  // Confirmation State

  const [confirmation, setConfirmation] = useState(null);

  // Cart Context

  const {
    cart,
    loading,
    error,
    actionLoading,
    refreshCart,
    updateCartQuantity,
    removeCartItem,
    clearCart,
  } = useCart();

  // Update Quantity

  const handleQuantityChange = async (cartItemId, quantity) => {
    if (actionLoading || loading || error) return;

    await updateCartQuantity(cartItemId, quantity);
  };

  // Remove Cart Item

  const handleRemove = (cartItemId) => {
    if (actionLoading || loading || error) return;

    setConfirmation({
      type: "remove",
      cartItemId,
    });
  };

  // Clear Cart

  const handleClearCart = () => {
    if (actionLoading || loading || error) return;

    setConfirmation({
      type: "clear",
    });
  };

  // Cancel Confirmation

  const handleCancelConfirmation = () => {
    if (actionLoading) return;

    setConfirmation(null);
  };

  // Confirm Action

  const handleConfirmAction = async () => {
    if (!confirmation || actionLoading || loading || error) return;

    let success = false;

    if (confirmation.type === "remove") {
      success = await removeCartItem(confirmation.cartItemId);
    } else if (confirmation.type === "clear") {
      success = await clearCart();
    }

    if (success) {
      setConfirmation(null);
    }
  };

  // Proceed to Checkout

  const handleCheckout = () => {
    if (actionLoading || loading || error) return;

    if (!cart?.items?.length) return;

    const hasUnavailableItems = cart.items.some(
      (item) => !item.isAvailable || !item.hasEnoughStock,
    );

    if (hasUnavailableItems) return;

    navigate("/checkout");
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {/* Continue Shopping */}

        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="mb-6 flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-[#8B1D2C]"
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </button>

        {/* Page Header */}

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Shopping Cart
            </h1>

            {!loading && !error && (
              <p className="mt-2 text-sm text-gray-500">
                {cart.totalQuantity}{" "}
                {cart.totalQuantity === 1 ? "item" : "items"} in your cart
              </p>
            )}
          </div>

          {/* Clear Cart Button */}

          {!loading && !error && cart.items.length > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              disabled={actionLoading}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={17} />
              Clear Cart
            </button>
          )}
        </div>

        {/* Loading State */}

        {loading && <CartSkeleton />}

        {/* Error State */}

        {!loading && error && (
          <div
            role="alert"
            className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm"
          >
            <h2 className="text-xl font-bold text-gray-900">
              Unable to load your cart
            </h2>

            <p className="mt-3 text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={refreshCart}
              disabled={actionLoading}
              className="mt-6 flex cursor-pointer items-center gap-2 rounded-xl bg-[#8B1D2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#701724] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty Cart State */}

        {!loading && !error && cart.items.length === 0 && <CartEmpty />}

        {/* Cart Content */}

        {!loading && !error && cart.items.length > 0 && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
            {/* Cart Items */}

            <CartItemList
              items={cart.items}
              onQuantityChange={handleQuantityChange}
              onRemove={handleRemove}
              actionLoading={actionLoading}
            />

            {/* Order Summary */}

            <div className="lg:sticky lg:top-24">
              <CartSummary
                cart={cart}
                actionLoading={actionLoading}
                onCheckout={handleCheckout}
              />
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}

      <ConfirmationModal
        isOpen={Boolean(confirmation)}
        title={
          confirmation?.type === "clear" ? "Clear your cart?" : "Remove item?"
        }
        message={
          confirmation?.type === "clear"
            ? "Are you sure you want to remove all products from your cart?"
            : "Are you sure you want to remove this product from your cart?"
        }
        confirmText={confirmation?.type === "clear" ? "Clear Cart" : "Remove"}
        cancelText="Cancel"
        onConfirm={handleConfirmAction}
        onCancel={handleCancelConfirmation}
        loading={actionLoading}
      />
    </main>
  );
};

export default Cart;
