export const RETURN_WINDOW_DAYS = 7;

export const RETURN_WINDOW_MS =
  RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export const MAX_RETURN_REASON_LENGTH = 500;

export const RETURN_REASONS = Object.freeze([
  "Received incorrect product",
  "Product arrived damaged",
  "Size does not fit",
  "Product quality not as expected",
  "Product does not match description",
  "Other",
]);