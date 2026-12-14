const BASE_DELAY = 60 * 1000;
const MAX_DELAY = 30 * 60 * 1000;

let consecutiveFailures = 0;
let blockedUntil = 0;

export const isGatewayRateLimitError = (error) => {
  return [error?.statusCode, error?.status, error?.response?.status].some(
    (status) => Number(status) === 429,
  );
};

export const getGatewayRetryAfter = () => {
  return Math.max(0, Math.ceil((blockedUntil - Date.now()) / 1000));
};

export const assertGatewayAvailable = () => {
  const retryAfter = getGatewayRetryAfter();

  if (retryAfter > 0) {
    const error = new Error(
      "Payment gateway is temporarily unavailable. Please try again later.",
    );

    error.statusCode = 429;
    error.code = "GATEWAY_RATE_LIMITED";
    error.retryAfter = retryAfter;

    throw error;
  }
};

export const executeGatewayRequest = async (operation) => {
  assertGatewayAvailable();

  try {
    const result = await operation();

    if (Date.now() >= blockedUntil) {
      consecutiveFailures = 0;
      blockedUntil = 0;
    }

    return result;
  } catch (error) {
    if (isGatewayRateLimitError(error)) {
      consecutiveFailures = Math.min(consecutiveFailures + 1, 6);

      const delay = Math.min(
        BASE_DELAY * 2 ** (consecutiveFailures - 1),
        MAX_DELAY,
      );

      blockedUntil = Math.max(blockedUntil, Date.now() + delay);
    }

    throw error;
  }
};
