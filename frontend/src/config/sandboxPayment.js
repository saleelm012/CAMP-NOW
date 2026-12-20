export const isSandboxPaymentEnabled = () => {
  return import.meta.env.DEV;
};

export const isDemoWalletEnabled = () => {
  return import.meta.env.VITE_DEMO_WALLET_ENABLED === "true";
};

export const isWalletPaymentEnabled = () => {
  return (
    isSandboxPaymentEnabled() ||
    isDemoWalletEnabled()
  );
};