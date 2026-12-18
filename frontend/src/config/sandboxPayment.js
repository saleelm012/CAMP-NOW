export const isSandboxPaymentEnabled = () => {
  return import.meta.env.DEV;
};
