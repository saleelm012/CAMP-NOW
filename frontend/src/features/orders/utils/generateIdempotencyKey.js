// Generate Unique Idempotency Key

export const generateIdempotencyKey = () => {
  return crypto.randomUUID();
};
