import dotenv from "dotenv";

dotenv.config();

const SUPPORTED_PAYMENT_MODES = Object.freeze(["test"]);

const SUPPORTED_ENVIRONMENTS = Object.freeze([
  "development",
  "test",
  "production",
]);

const paymentConfig = {
  mode: process.env.PAYMENT_MODE || "test",

  currency: process.env.PAYMENT_CURRENCY || "INR",

  reservationMinutes: Number(process.env.PAYMENT_RESERVATION_MINUTES || 15),
};

// Validate Payment Mode

if (!SUPPORTED_PAYMENT_MODES.includes(paymentConfig.mode)) {
  throw new Error("Unsupported payment mode");
}

// Validate Environment

if (!SUPPORTED_ENVIRONMENTS.includes(process.env.NODE_ENV)) {
  throw new Error("Unsupported payment environment");
}

// Validate Currency

if (paymentConfig.currency !== "INR") {
  throw new Error("Unsupported payment currency");
}

// Validate Reservation Duration

if (
  !Number.isSafeInteger(paymentConfig.reservationMinutes) ||
  paymentConfig.reservationMinutes <= 0
) {
  throw new Error("Invalid payment reservation duration");
}

export default Object.freeze(paymentConfig);
