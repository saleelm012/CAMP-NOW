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