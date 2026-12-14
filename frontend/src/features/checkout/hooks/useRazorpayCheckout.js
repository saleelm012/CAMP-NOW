import { useState, useRef } from "react";

import { loadRazorpayCheckout } from "../utils/loadRazorpayCheckout";

import { verifyRazorpayPayment } from "../services/razorpayPaymentService";

import { useNotification } from "../../../context/NotificationContext";

const useRazorpayCheckout = () => {
  const [paymentLoading, setPaymentLoading] = useState(false);

  const paymentInProgressRef = useRef(false);

  const { showNotification } = useNotification();

  const openCheckout = async ({ order, payment }) => {
    if (paymentInProgressRef.current) return null;

    if (
      !order?._id ||
      !payment?.keyId?.startsWith("rzp_test_") ||
      !payment?.razorpayOrderId ||
      !Number.isSafeInteger(payment.amount) ||
      payment.amount <= 0 ||
      payment.currency !== "INR"
    ) {
      showNotification(
        "Payment checkout is not available for this order.",
        "warning",
      );

      return null;
    }

    paymentInProgressRef.current = true;
    setPaymentLoading(true);

    try {
      await loadRazorpayCheckout();

      return await new Promise((resolve) => {
        let settled = false;
        let verificationStarted = false;
        let paymentFailed = false;

        // Complete Checkout Operation

        const finish = (result) => {
          if (settled) return;

          settled = true;

          paymentInProgressRef.current = false;
          setPaymentLoading(false);

          resolve(result);
        };

        const options = {
          key: payment.keyId,
          amount: payment.amount,
          currency: payment.currency,
          order_id: payment.razorpayOrderId,
          name: "CAMP NOU",
          description: "Football Store Order",

          // Handle Successful Payment

          handler: async (response) => {
            if (settled || verificationStarted) return;

            verificationStarted = true;
            paymentFailed = false;

            try {
              if (response.razorpay_order_id !== payment.razorpayOrderId) {
                throw new Error("Payment order mismatch");
              }

              const result = await verifyRazorpayPayment({
                orderId: order._id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });

              // Payment Under Review

              if (result.requiresReview) {
                showNotification(
                  "Payment received. Order confirmation is under review.",
                  "warning",
                );

                finish({
                  outcome: "payment_review",
                  orderId: order._id,
                  result,
                });

                return;
              }

              // Payment Success

              if (result.success === true) {
                showNotification(
                  "Payment successful. Your payment has been verified.",
                  "success",
                );

                finish({
                  outcome: "payment_verified",
                  orderId: order._id,
                  result,
                });

                return;
              }

              throw new Error("Payment confirmation is pending");
            } catch (error) {
              // Payment Verification Pending

              showNotification(
                "Payment verification is pending. Please check your order status.",
                "warning",
              );

              finish({
                outcome: "verification_pending",
                orderId: order._id,
              });
            }
          },

          // Handle Checkout Window Close

          modal: {
            ondismiss: () => {
              if (settled || verificationStarted) return;

              if (paymentFailed) {
                showNotification(
                  "Payment attempt failed. Your order is pending. Please try again.",
                  "error",
                );
              } else {
                showNotification(
                  "Payment is pending. You can resume your payment.",
                  "warning",
                );
              }

              finish({
                outcome: paymentFailed ? "payment_failed" : "checkout_closed",

                orderId: order._id,
              });
            },
          },

          // Allow Payment Retry Inside Checkout

          retry: {
            enabled: true,
          },

          theme: {
            color: "#172554",
          },
        };

        try {
          const checkout = new window.Razorpay(options);

          // Handle Failed Payment Attempt

          checkout.on("payment.failed", () => {
            if (settled || verificationStarted) return;

            paymentFailed = true;

            showNotification(
              "Payment attempt failed. Please try again.",
              "error",
            );
          });

          checkout.open();
        } catch (error) {
          showNotification("Unable to open payment checkout", "error");

          finish(null);
        }
      });
    } catch (error) {
      showNotification(
        error.message || "Unable to load payment checkout",
        "error",
      );

      return null;
    } finally {
      paymentInProgressRef.current = false;
      setPaymentLoading(false);
    }
  };

  return {
    paymentLoading,
    openCheckout,
  };
};

export default useRazorpayCheckout;
