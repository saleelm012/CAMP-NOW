// Format Wallet Amount

export const formatWalletAmount = (amount, currency = "INR") => {
  if (!Number.isSafeInteger(amount)) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount / 100);
};

// Format Wallet Transaction Date

export const formatWalletDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(parsedDate);
};

// Get Transaction Type Label

export const getTransactionTypeLabel = (type) => {
  const labels = {
    credit: "Credit",
    debit: "Debit",
  };

  return labels[type] ?? "Unknown";
};

// Get Transaction Source Label

export const getTransactionSourceLabel = (source) => {
  const labels = {
    refund: "Order Refund",
    purchase: "Order Payment",
    referral: "Referral Reward",
  };

  return labels[source] ?? "Wallet Transaction";
};

// Format Signed Transaction Amount

export const formatTransactionAmount = (amount, type, currency = "INR") => {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return "—";
  }

  const formattedAmount = formatWalletAmount(amount, currency);

  if (type === "credit") {
    return `+${formattedAmount}`;
  }

  if (type === "debit") {
    return `-${formattedAmount}`;
  }

  return formattedAmount;
};
