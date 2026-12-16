export const REFUND_REQUEST_STATE = Object.freeze({
  NOT_STARTED: "not_started",
  PROCESSING: "processing",
  SUBMITTED: "submitted",
  REQUIRES_REVIEW: "requires_review",
  COMPLETED: "completed",
});

export const REFUND_METHOD = Object.freeze({
  ORIGINAL_PAYMENT: "original_payment",
  WALLET: "wallet",
});

export const MAX_REFUND_NOTE_LENGTH = 300;