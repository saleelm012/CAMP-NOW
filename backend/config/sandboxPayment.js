import paymentConfig from "./payment.js";

export const isSandboxPaymentEnabled = () => {
  const isTestEnvironment = ["development", "test"].includes(
    process.env.NODE_ENV,
  );

  if (paymentConfig.mode !== "test") return false;
  if (isTestEnvironment) return true;

  // Hosted test orders must never affect store inventory or private demo data.
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.SANDBOX_PAYMENT_ENABLED !== "true" ||
    process.env.PAYMENT_MODE !== "test" ||
    process.env.DEMO_MODE === "true" ||
    process.env.STORE_CREDIT_ENABLED === "true"
  ) return false;

  try {
    const expected = process.env.SANDBOX_DATABASE_NAME ?? "football_ecommerce_sandbox";
    const database = new URL(process.env.MONGO_URI).pathname.slice(1);
    return Boolean(database && database !== "football_ecommerce_demo" && database === expected);
  } catch {
    return false;
  }
};

export const isDemoWalletEnabled = () => {
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.DEMO_MODE !== "true" ||
    process.env.DEMO_WALLET_ENABLED !== "true" ||
    paymentConfig.mode !== "test" ||
    (process.env.DEMO_ACCESS_TOKEN?.length ?? 0) < 32
  ) {
    return false;
  }

  try {
    const databaseName = new URL(
      process.env.MONGO_URI,
    ).pathname.slice(1);

    return databaseName === "football_ecommerce_demo";
  } catch {
    return false;
  }
};
export const getPaymentAvailability = () => {
  const sandbox = isSandboxPaymentEnabled();
  return {
    razorpay: Boolean(
      sandbox &&
      process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
      process.env.RAZORPAY_KEY_SECRET?.trim()
    ),
    wallet: sandbox || isDemoWalletEnabled(),
  };
};
