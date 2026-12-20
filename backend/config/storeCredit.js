import {
  isSandboxPaymentEnabled,
  isDemoWalletEnabled,
} from "./sandboxPayment.js";

export const isProductionStoreCreditEnabled = () => {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.DEMO_MODE !== "true" &&
    process.env.STORE_CREDIT_ENABLED === "true"
  );
};

export const isSimulatedWalletEnabled = () => {
  return (
    isSandboxPaymentEnabled() ||
    isDemoWalletEnabled()
  );
};

export const isWalletPaymentEnabled = () => {
  return (
    isSimulatedWalletEnabled() ||
    isProductionStoreCreditEnabled()
  );
};