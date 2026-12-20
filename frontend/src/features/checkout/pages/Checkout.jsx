import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, useOutletContext } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from "lucide-react";

import useCheckout from "../hooks/useCheckout";
import useCheckoutWallet from "../hooks/useCheckoutWallet";
import useCheckoutAddresses from "../hooks/useCheckoutAddresses";
import useRazorpayCheckout from "../hooks/useRazorpayCheckout";

import usePlaceOrder from "../../orders/hooks/usePlaceOrder";
import useActiveReservation from "../../payment/hooks/useActiveReservation";
import useReservationMatch from "../../payment/hooks/useReservationMatch";
import usePaymentCountdown from "../../payment/hooks/usePaymentCountdown";
import PaymentCountdown from "../../payment/components/PaymentCountdown";
import { useNotification } from "../../../context/NotificationContext";

import CheckoutAddress from "../components/CheckoutAddress";
import CheckoutOrderSummary from "../components/CheckoutOrderSummary";
import CheckoutPaymentMethod from "../components/CheckoutPaymentMethod";

import CancelPaymentModal from "../components/CancelPaymentModal";
import {
  recoverRazorpayPayment,
  cancelRazorpayPayment,
} from "../services/razorpayPaymentService";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Get Authenticated User

  const { user } = useOutletContext() ?? {};

  const userId = user?._id;
  const { showNotification } = useNotification();

  const returnedAddressIdRef = useRef(
    location.state?.selectedAddressId || null,
  );

  const orderCompletedRef = useRef(false);

  const [completedOrder, setCompletedOrder] = useState(null);

  const [recoveringPayment, setRecoveringPayment] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancellingPayment, setCancellingPayment] = useState(false);
  const cancellationRef = useRef(false);

  const {
    checkout,
    loading,
    error,

    selectedAddressId,
    selectAddress,

    paymentMethod,
    selectPaymentMethod,

    canPlaceOrder,
    refreshCheckout,
  } = useCheckout();

  const razorpayEnabled = checkout?.paymentAvailability?.razorpay === true;

  const {
    balance: walletBalance,
    loading: walletLoading,
    error: walletError,
    walletPaymentEnabled,
    canPayWithWallet,
    remainingBalance,
    insufficientAmount,
    refreshWallet,
  } = useCheckoutWallet({
    walletPaymentEnabled: checkout?.paymentAvailability?.wallet === true,
    userId,
    totalAmount: checkout?.pricing?.totalAmount,
  });

  const {
    addresses,
    loading: addressesLoading,
    error: addressesError,
    defaultAddress,
    refreshAddresses,
  } = useCheckoutAddresses();

  const {
    placingOrder,
    error: orderError,
    storageError,
    initializing,
    pendingAttempt,
    hasPendingAttempt,
    shouldRefreshCheckout,
    shouldRefreshWallet,
    submitOrder,
    checkOrderStatus,
    retryOrder,
  } = usePlaceOrder(userId);

  // Refresh Wallet After Payment Errors

  useEffect(() => {
    if (shouldRefreshWallet && walletPaymentEnabled) {
      refreshWallet();
    }
  }, [shouldRefreshWallet, walletPaymentEnabled, refreshWallet]);

  const { paymentLoading, openCheckout } = useRazorpayCheckout();

  // Active Payment Reservation

  const {
    reservation,
    loading: reservationLoading,
    error: reservationError,
    hasActiveReservation,
    refreshReservation,
  } = useActiveReservation(userId);

  // Reservation Countdown (server expiry timestamp)
  const reservationExpiresAt = hasActiveReservation
    ? reservation?.order?.reservationExpiresAt
    : null;
  const { formattedTime, isExpired: countdownExpired } =
    usePaymentCountdown(reservationExpiresAt);
  const hasValidExpiry =
    Boolean(reservationExpiresAt) &&
    Number.isFinite(new Date(reservationExpiresAt).getTime());
  const isReservationExpired =
    Boolean(reservation?.isExpired) || (hasValidExpiry && countdownExpired);

  // Verify Matching Order Reservation

  const { isSameOrder } = useReservationMatch({
    userId,
    pendingAttempt,
    reservation,
    reservationLoading,
    reservationError,
  });

  // Checkout Lock

  const isCheckoutLocked =
    initializing ||
    placingOrder ||
    paymentLoading ||
    cancellingPayment ||
    Boolean(cancelTarget) ||
    recoveringPayment ||
    hasPendingAttempt ||
    Boolean(storageError) ||
    Boolean(completedOrder) ||
    reservationLoading ||
    Boolean(reservationError) ||
    hasActiveReservation;

  const isFingerprintValid =
    typeof checkout?.checkoutFingerprint === "string" &&
    /^[a-f0-9]{64}$/.test(checkout.checkoutFingerprint);

  const isPaymentMethodValid =
    paymentMethod === "COD" ||
    (paymentMethod === "RAZORPAY" && razorpayEnabled) ||
    (paymentMethod === "WALLET" && canPayWithWallet);

  // Restore or Automatically Select Delivery Address

  useEffect(() => {
    if (addressesLoading || addressesError || isCheckoutLocked) {
      return;
    }

    const returnedAddressId = returnedAddressIdRef.current;

    // Select Newly Added or Edited Address

    if (returnedAddressId) {
      const returnedAddress = addresses.find(
        (address) => address._id === returnedAddressId,
      );

      returnedAddressIdRef.current = null;

      if (returnedAddress) {
        selectAddress(returnedAddress._id);
        return;
      }
    }

    // Preserve Existing Selected Address

    const isSelectedAddressAvailable = addresses.some(
      (address) => address._id === selectedAddressId,
    );

    if (isSelectedAddressAvailable) return;

    // Select Default Address

    const fallbackAddressId = defaultAddress?._id || null;

    if (selectedAddressId !== fallbackAddressId) {
      selectAddress(fallbackAddressId);
    }
  }, [
    addresses,
    addressesLoading,
    addressesError,
    defaultAddress,
    selectedAddressId,
    selectAddress,
    isCheckoutLocked,
  ]);

  // Select Delivery Address

  const handleSelectAddress = (addressId) => {
    if (isCheckoutLocked) return;

    selectAddress(addressId);
  };

  // Select Payment Method

  const handleSelectPaymentMethod = (method) => {
    if (isCheckoutLocked) return;

    if (method === "WALLET" && !canPayWithWallet) return;

    if (method === "RAZORPAY" && !razorpayEnabled) return;

    selectPaymentMethod(method);
  };

  // Add Address

  const handleAddAddress = () => {
    if (isCheckoutLocked) return;

    navigate("/profile/addresses/add", {
      state: {
        returnTo: "/checkout",
      },
    });
  };

  // Edit Address

  const handleEditAddress = (addressId) => {
    if (isCheckoutLocked) return;

    navigate(`/profile/addresses/edit/${addressId}`, {
      state: {
        returnTo: "/checkout",
      },
    });
  };

  // Refresh Addresses

  const handleRefreshAddresses = () => {
    if (isCheckoutLocked) return;

    return refreshAddresses();
  };

  // Refresh Checkout

  const handleRefreshCheckout = () => {
    if (isCheckoutLocked) return;

    return refreshCheckout();
  };

  // Handle Order Response

  const handleOrderResponse = async (response) => {
    if (orderCompletedRef.current) return;

    if (!response) {
      await refreshReservation();

      return;
    }

    if (!response.order?._id || !response.order.orderId) {
      return;
    }

    // Successfully Completed Order

    if (response.outcome === "completed") {
      orderCompletedRef.current = true;

      setCompletedOrder(response.order);

      navigate("/order-success", {
        replace: true,

        state: {
          order: response.order,
        },
      });

      return;
    }

    // Pending Online Payment

    if (response.outcome === "payment_pending") {
      const payment = response.payment;
      const providerMode = payment?.providerMode;

      if (providerMode === "test") {
        const paymentResult = await openCheckout({
          order: response.order,
          payment,
        });

        if (paymentResult?.outcome === "payment_verified") {
          // Re-check the saved order against the backend before
          // displaying success. The hook clears the attempt only
          // after it sees a confirmed/paid/deducted order.
          const recovered = await checkOrderStatus();

          if (recovered?.outcome === "completed") {
            orderCompletedRef.current = true;
            setCompletedOrder(recovered.order);
            navigate("/order-success", {
              replace: true,
              state: { order: recovered.order },
            });
            return;
          }
        }

        // Dismissal, failure, review, or uncertain verification:
        // keep the idempotency attempt and refresh the reservation.
        await refreshReservation();
        return;
      }

      showNotification(
        "Payment details are unavailable. Please check your existing order status.",
        "warning",
      );
      await refreshReservation();
      return;
    }

    // Cancelled Order

    if (response.outcome === "cancelled") {
      await refreshReservation();

      await refreshCheckout();
    }
  };

  // Place Order

  const handlePlaceOrder = async () => {
    if (
      !userId ||
      isCheckoutLocked ||
      orderCompletedRef.current ||
      !canPlaceOrder ||
      !isFingerprintValid ||
      !isPaymentMethodValid ||
      addressesLoading ||
      addressesError
    ) {
      return;
    }

    const response = await submitOrder({
      addressId: selectedAddressId,
      paymentMethod,
      checkoutFingerprint: checkout.checkoutFingerprint,
    });

    await handleOrderResponse(response);
  };

  // Check Pending Order Status

  const handleCheckOrderStatus = async () => {
    if (
      placingOrder ||
      paymentLoading ||
      cancellingPayment ||
      Boolean(cancelTarget) ||
      recoveringPayment ||
      initializing ||
      storageError ||
      reservationLoading ||
      !hasPendingAttempt ||
      orderCompletedRef.current
    ) {
      return;
    }

    const response = await checkOrderStatus();

    await handleOrderResponse(response);
  };

  // Retry Pending Order

  const handleRetryOrder = async () => {
    if (
      placingOrder ||
      paymentLoading ||
      cancellingPayment ||
      Boolean(cancelTarget) ||
      recoveringPayment ||
      initializing ||
      storageError ||
      reservationLoading ||
      hasActiveReservation ||
      reservationError ||
      !hasPendingAttempt ||
      orderCompletedRef.current
    ) {
      return;
    }

    const response = await retryOrder();

    await handleOrderResponse(response);
  };

  // Cancel Existing Test Reservation

  const handleCancelPayment = async () => {
    if (
      cancellationRef.current ||
      !cancelTarget ||
      !userId ||
      placingOrder ||
      paymentLoading ||
      recoveringPayment ||
      initializing ||
      reservationLoading ||
      reservationError ||
      orderCompletedRef.current ||
      reservation?.payment?.providerMode !== "test" ||
      reservation?.order?._id !== cancelTarget
    )
      return;

    cancellationRef.current = true;
    setCancellingPayment(true);

    try {
      const result = await cancelRazorpayPayment(cancelTarget);
      setCancelTarget(null);
      showNotification(result.message || "Pending order cancelled", "success");

      if (hasPendingAttempt && isSameOrder && !storageError) {
        const recovered = await checkOrderStatus();
        if (recovered?.outcome !== "cancelled") {
          showNotification(
            "Please check your saved order status before placing another order.",
            "warning",
          );
        }
      }
      await refreshCheckout();
    } catch (error) {
      setCancelTarget(null);
      showNotification(error.message || "Unable to cancel payment", "warning");
    } finally {
      try {
        await refreshReservation();
      } finally {
        cancellationRef.current = false;
        setCancellingPayment(false);
      }
    }
  };

  // Resume Existing Payment

  const handleResumePayment = async () => {
    if (
      !userId ||
      placingOrder ||
      paymentLoading ||
      cancellingPayment ||
      Boolean(cancelTarget) ||
      recoveringPayment ||
      initializing ||
      reservationLoading ||
      reservationError ||
      orderCompletedRef.current ||
      !reservation?.order?._id
    ) {
      return;
    }

    if (reservation.payment?.providerMode !== "test") {
      showNotification("Unsupported payment mode", "warning");
      return;
    }

    setRecoveringPayment(true);

    try {
      const result = await recoverRazorpayPayment(reservation.order._id);

      // Resolve a locally cancelled test reservation through the saved attempt.
      if (result.status === "cancelled" && result.requiresReview === false) {
        if (hasPendingAttempt) {
          const recovered = await checkOrderStatus();

          if (recovered?.outcome === "completed") {
            await handleOrderResponse(recovered);
            return;
          }

          if (recovered?.outcome !== "cancelled") {
            showNotification(
              "Please verify your saved order attempt before placing another order.",
              "warning",
            );
            await refreshReservation();
            return;
          }

          await handleOrderResponse(recovered);
        } else {
          await refreshCheckout();
          await refreshReservation();
          showNotification(
            result.message || "Expired reservation released",
            "success",
          );
        }

        return;
      }

      let isConfirmed = result.status === "confirmed";

      if (
        result.status === "pending" &&
        result.canResume === true &&
        result.payment &&
        !reservation.isExpired &&
        hasValidExpiry &&
        new Date(reservationExpiresAt).getTime() > Date.now()
      ) {
        const paymentResult = await openCheckout({
          order: reservation.order,
          payment: result.payment,
        });

        isConfirmed = paymentResult?.outcome === "payment_verified";
      } else if (result.status === "review") {
        showNotification(
          "Payment requires review. Please check your order status.",
          "warning",
        );
      } else if (!isConfirmed) {
        showNotification(
          "Payment is still pending. Please check again shortly.",
          "warning",
        );
      }

      if (isConfirmed) {
        const recovered = await checkOrderStatus();

        if (recovered?.outcome === "completed") {
          orderCompletedRef.current = true;
          setCompletedOrder(recovered.order);

          navigate("/order-success", {
            replace: true,
            state: { order: recovered.order },
          });

          return;
        }

        showNotification(
          "Payment confirmed. Please refresh your order status.",
          "warning",
        );
      }

      await refreshReservation();
    } catch (error) {
      showNotification(error.message || "Unable to recover payment", "error");
    } finally {
      setRecoveringPayment(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F6F8]">
      <CancelPaymentModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => {
          if (!cancellationRef.current) setCancelTarget(null);
        }}
        onConfirm={handleCancelPayment}
        loading={cancellingPayment}
      />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        {/* Checkout Header Banner */}

        <header className="relative mb-7 overflow-hidden rounded-3xl border border-neutral-800/80 bg-[#0B1324] p-5 shadow-md shadow-black/10 sm:p-7">
          {/* Stadium-to-Crimson Backdrop */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(108deg, #0B1324 0%, #0E1220 48%, #340C18 78%, #7E1326 100%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#C81E3A]/25 blur-3xl"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25"
            style={{
              backgroundImage:
                "repeating-linear-gradient(125deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 14px, transparent 14px, transparent 32px)",
            }}
          />

          <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <button
                type="button"
                disabled={
                  placingOrder ||
                  cancellingPayment ||
                  Boolean(cancelTarget) ||
                  recoveringPayment ||
                  paymentLoading ||
                  initializing ||
                  hasPendingAttempt ||
                  Boolean(storageError)
                }
                onClick={() => {
                  if (
                    !placingOrder &&
                    !cancellingPayment &&
                    !cancelTarget &&
                    !recoveringPayment &&
                    !paymentLoading &&
                    !initializing &&
                    !hasPendingAttempt &&
                    !storageError
                  ) {
                    navigate("/cart");
                  }
                }}
                className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-xs transition-all hover:border-white/30 hover:bg-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft size={14} />
                Back to Cart
              </button>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Secure <span className="text-[#E5A8B0]">Checkout</span>
              </h1>

              <p className="mt-1.5 text-xs text-neutral-300/85 sm:text-sm">
                Complete your order by selecting your delivery address and
                payment method.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-black/35 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md sm:self-auto">
              <Lock size={14} className="text-emerald-400" />
              <span>Encrypted Order Flow</span>
            </div>
          </div>
        </header>

        {/* Active Reservation Loading */}

        {reservationLoading && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 text-sm font-medium text-neutral-700 shadow-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[#8B1D2C]">
              <Loader2 size={17} className="animate-spin" />
            </span>
            Checking existing payment reservations...
          </div>
        )}

        {/* Reservation Error */}

        {reservationError && !reservationLoading && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50/95 p-5 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertCircle size={18} />
              </span>

              <div className="flex-1">
                <h2 className="text-sm font-bold text-red-800">
                  Unable to Check Payment Reservation
                </h2>

                <p className="mt-2 text-sm text-red-700">{reservationError}</p>

                <button
                  type="button"
                  onClick={refreshReservation}
                  disabled={placingOrder}
                  className="mt-4 cursor-pointer rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Existing Payment Reservation */}

        {hasActiveReservation &&
          !reservationLoading &&
          !reservationError &&
          !completedOrder && (
            <section className="mb-6 rounded-2xl border border-amber-200/90 bg-amber-50/95 p-5 shadow-xs sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-100 text-amber-700">
                  <AlertCircle size={20} />
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-amber-950">
                    {isReservationExpired
                      ? "Expired Payment Reservation"
                      : "Pending Payment Found"}
                  </h2>

                  <p className="mt-1.5 text-sm leading-relaxed text-amber-800">
                    {isReservationExpired
                      ? "Your payment reservation has expired. Please resolve it before placing another order."
                      : "You already have a pending payment. Complete or cancel it before placing another order."}
                  </p>

                  <p className="mt-2 text-sm font-medium text-amber-900">
                    Order ID: {reservation.order.orderId}
                  </p>

                  {hasValidExpiry && (
                    <div className="mt-4">
                      <PaymentCountdown
                        formattedTime={
                          isReservationExpired ? "00:00" : formattedTime
                        }
                        isExpired={isReservationExpired}
                      />
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleResumePayment}
                      disabled={
                        placingOrder ||
                        paymentLoading ||
                        initializing ||
                        recoveringPayment ||
                        cancellingPayment ||
                        Boolean(cancelTarget)
                      }
                      className="cursor-pointer rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#8B1D2C]/25 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {paymentLoading
                        ? "Payment in progress..."
                        : recoveringPayment
                          ? "Checking Payment..."
                          : isReservationExpired
                            ? "Check Expired Payment"
                            : "Resume Payment"}
                    </button>

                    {reservation.payment?.providerMode === "test" && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(reservation.order._id)}
                        disabled={
                          placingOrder ||
                          paymentLoading ||
                          initializing ||
                          recoveringPayment ||
                          cancellingPayment ||
                          Boolean(cancelTarget)
                        }
                        className="cursor-pointer rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Cancel Payment
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={refreshReservation}
                      disabled={
                        placingOrder ||
                        paymentLoading ||
                        initializing ||
                        recoveringPayment ||
                        cancellingPayment ||
                        Boolean(cancelTarget)
                      }
                      className="cursor-pointer rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-900 shadow-2xs transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Refresh Status
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

        {/* Initialize Order Attempt */}

        {initializing && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 text-sm font-medium text-neutral-700 shadow-xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[#8B1D2C]">
              <Loader2 size={17} className="animate-spin" />
            </span>
            Checking previous order attempts...
          </div>
        )}

        {/* Successful Order Message */}

        {completedOrder && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/95 p-4 shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 size={18} />
            </span>

            <div>
              <p className="text-sm font-bold text-emerald-800">
                Order placed successfully
              </p>

              <p className="mt-0.5 text-xs font-medium text-emerald-700 sm:text-sm">
                Order ID: {completedOrder.orderId}
              </p>
            </div>
          </div>
        )}

        {/* Storage Error Message */}

        {storageError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/95 p-4 text-sm text-red-700 shadow-xs"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <AlertCircle size={18} />
            </span>

            <div>
              <p className="font-bold text-red-800">
                Order storage unavailable
              </p>

              <p className="mt-1 leading-relaxed">{storageError}</p>
            </div>
          </div>
        )}

        {/* Order Error Message */}

        {orderError && !completedOrder && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50/95 p-4 text-sm font-medium text-red-700 shadow-xs"
          >
            <AlertCircle size={18} className="shrink-0 text-red-600" />
            <span>{orderError}</span>
          </div>
        )}

        {/* Pending Order Recovery */}

        {hasPendingAttempt &&
          !isSameOrder &&
          !completedOrder &&
          !storageError &&
          !initializing && (
            <section className="mb-6 rounded-2xl border border-amber-200/90 bg-amber-50/95 p-5 shadow-xs sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-100 text-amber-700">
                  <AlertCircle size={20} />
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-amber-950">
                    Pending order attempt
                  </h2>

                  <p className="mt-1.5 text-sm leading-relaxed text-amber-800">
                    Your previous order status has not been confirmed. Check its
                    status or retry the original order using the same saved
                    order details.
                  </p>

                  <p className="mt-1.5 text-sm font-medium text-amber-800">
                    Please resolve this attempt before placing another order.
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={
                        placingOrder ||
                        reservationLoading ||
                        recoveringPayment ||
                        cancellingPayment ||
                        Boolean(cancelTarget)
                      }
                      onClick={handleCheckOrderStatus}
                      className="cursor-pointer rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-900 shadow-2xs transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Check Order Status
                    </button>

                    <button
                      type="button"
                      disabled={
                        placingOrder ||
                        reservationLoading ||
                        cancellingPayment ||
                        Boolean(cancelTarget) ||
                        recoveringPayment ||
                        hasActiveReservation ||
                        Boolean(reservationError)
                      }
                      onClick={handleRetryOrder}
                      className="cursor-pointer rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#8B1D2C]/25 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Retry Original Order
                    </button>
                  </div>

                  {placingOrder && (
                    <div
                      role="status"
                      className="mt-4 flex items-center gap-2 text-sm font-medium text-amber-800"
                    >
                      <Loader2 size={16} className="animate-spin" />
                      Confirming your order status...
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

        {/* Refresh Checkout Message */}

        {shouldRefreshCheckout && !isCheckoutLocked && !completedOrder && (
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/95 p-4 shadow-xs sm:flex-row sm:items-center sm:px-5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={18} className="shrink-0 text-amber-700" />
              <p className="text-sm font-medium text-amber-900">
                Please refresh and review your checkout details before placing
                another order.
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleRefreshCheckout}
              className="shrink-0 cursor-pointer self-start rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-amber-900 shadow-2xs transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              {loading ? "Refreshing..." : "Refresh Checkout"}
            </button>
          </div>
        )}

        {/* Checkout Content */}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_450px]">
          {/* Left Section */}

          <div className="min-w-0 space-y-6">
            {/* Delivery Address */}

            <CheckoutAddress
              addresses={addresses}
              loading={addressesLoading}
              error={addressesError}
              selectedAddressId={selectedAddressId}
              onSelectAddress={handleSelectAddress}
              onAddAddress={handleAddAddress}
              onEditAddress={handleEditAddress}
              onRetry={handleRefreshAddresses}
              disabled={isCheckoutLocked}
            />

            {/* Payment Method */}

            <CheckoutPaymentMethod
              razorpayEnabled={razorpayEnabled}
              paymentMethod={paymentMethod}
              onSelectPaymentMethod={handleSelectPaymentMethod}
              disabled={isCheckoutLocked}
              walletBalance={walletBalance}
              walletLoading={walletLoading}
              walletError={walletError}
              walletPaymentEnabled={walletPaymentEnabled}
              canPayWithWallet={canPayWithWallet}
              remainingBalance={remainingBalance}
              insufficientAmount={insufficientAmount}
              totalAmount={checkout?.pricing?.totalAmount}
              onRefreshWallet={refreshWallet}
            />
          </div>

          {/* Right Section */}

          <div className="min-w-0 self-start lg:sticky lg:top-24">
            {/* Order Summary */}

            <CheckoutOrderSummary
              checkout={checkout}
              loading={loading}
              error={error}
              onRetry={handleRefreshCheckout}
              canPlaceOrder={
                Boolean(userId) &&
                canPlaceOrder &&
                isFingerprintValid &&
                isPaymentMethodValid &&
                !addressesLoading &&
                !addressesError &&
                !isCheckoutLocked
              }
              onPlaceOrder={handlePlaceOrder}
              placingOrder={placingOrder || paymentLoading}
              orderCompleted={Boolean(completedOrder)}
            />
          </div>
        </div>
      </div>
    </main>
  );
};

export default Checkout;