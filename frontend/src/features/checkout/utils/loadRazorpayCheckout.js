
let checkoutScriptPromise = null;

export const loadRazorpayCheckout = () => {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("Razorpay Checkout requires a browser"),
    );
  }

  if (window.Razorpay) {
    return Promise.resolve();
  }

  if (checkoutScriptPromise) {
    return checkoutScriptPromise;
  }

  checkoutScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src =
      "https://checkout.razorpay.com/v1/checkout.js";

    script.async = true;

    script.onload = () => {
      if (window.Razorpay) {
        resolve();
      } else {
        reject(
          new Error("Razorpay Checkout is unavailable"),
        );
      }
    };

    script.onerror = () => {
      reject(
        new Error("Unable to load Razorpay Checkout"),
      );
    };

    document.body.appendChild(script);
  }).catch((error) => {
    checkoutScriptPromise = null;
    throw error;
  });

  return checkoutScriptPromise;
};
