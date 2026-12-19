import paymentConfig from "./payment.js";

export const isSandboxPaymentEnabled = () => {
  const isTestEnvironment = ["development", "test"].includes(
    process.env.NODE_ENV,
  );

  return (
    isTestEnvironment &&
    paymentConfig.mode === "test"
  );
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