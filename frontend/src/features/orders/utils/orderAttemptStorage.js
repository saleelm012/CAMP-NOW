const STORAGE_PREFIX = "campnou:orderAttempt:";

const STORAGE_VERSION = 2;

const VALID_PAYMENT_METHODS = ["COD", "RAZORPAY", "WALLET"];

// Validate MongoDB ObjectId

const isValidId = (id) => {
  return typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);
};

// Generate User-Specific Storage Key

const getStorageKey = (userId) => {
  if (!isValidId(userId)) {
    throw new Error("Invalid user ID");
  }

  return `${STORAGE_PREFIX}${userId.toLowerCase()}`;
};

// Validate Order Attempt

const isValidOrderAttempt = (attempt) => {
  return (
    attempt !== null &&
    typeof attempt === "object" &&
    attempt.version === STORAGE_VERSION &&
    isValidId(attempt.addressId) &&
    VALID_PAYMENT_METHODS.includes(attempt.paymentMethod) &&
    typeof attempt.idempotencyKey === "string" &&
    /^[a-zA-Z0-9_-]{16,128}$/.test(attempt.idempotencyKey) &&
    typeof attempt.checkoutFingerprint === "string" &&
    /^[a-f0-9]{64}$/.test(attempt.checkoutFingerprint) &&
    Number.isSafeInteger(attempt.createdAt) &&
    attempt.createdAt > 0
  );
};

// Save Pending Order Attempt

export const saveOrderAttempt = (userId, attempt) => {
  const storageKey = getStorageKey(userId);

  const orderAttempt = {
    version: STORAGE_VERSION,

    addressId: attempt.addressId,

    paymentMethod: attempt.paymentMethod,

    idempotencyKey: attempt.idempotencyKey,

    checkoutFingerprint: attempt.checkoutFingerprint,

    createdAt: attempt.createdAt ?? Date.now(),
  };

  if (!isValidOrderAttempt(orderAttempt)) {
    throw new Error("Invalid order attempt");
  }

  sessionStorage.setItem(storageKey, JSON.stringify(orderAttempt));

  return orderAttempt;
};

// Get Pending Order Attempt

export const getOrderAttempt = (userId) => {
  const storageKey = getStorageKey(userId);

  const storedAttempt = sessionStorage.getItem(storageKey);

  if (storedAttempt === null) {
    return null;
  }

  const orderAttempt = JSON.parse(storedAttempt);

  if (!isValidOrderAttempt(orderAttempt)) {
    throw new Error("Invalid stored order attempt");
  }

  return orderAttempt;
};

// Clear Pending Order Attempt

export const clearOrderAttempt = (userId) => {
  const storageKey = getStorageKey(userId);

  sessionStorage.removeItem(storageKey);
};