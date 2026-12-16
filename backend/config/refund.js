const refundConfig = Object.freeze({
  get walletRefundEnabled() {
    return process.env.WALLET_REFUND_ENABLED === "true";
  },
});

export default refundConfig;