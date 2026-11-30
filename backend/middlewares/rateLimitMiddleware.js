import rateLimit from "express-rate-limit";

const createLimiter = (
  minutes,
  limit,
  message,
  skipSuccessfulRequests = false
) => {
  return rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    message: {
      message,
    },
  });
};

// Customer Login
const loginLimiter = createLimiter(
  15,
  5,
  "Too many login attempts. Please try again after 15 minutes.",
  true
);

// Google Login
const googleLoginLimiter = createLimiter(
  15,
  5,
  "Too many Google login attempts. Please try again later.",
  true
);

// Admin Login
const adminLoginLimiter = createLimiter(
  15,
  5,
  "Too many admin login attempts. Please try again later.",
  true
);

// Registration
const registerLimiter = createLimiter(
  15,
  5,
  "Too many registration attempts. Please try again later."
);

// Registration OTP Verification
const otpVerifyLimiter = createLimiter(
  5,
  5,
  "Too many OTP verification attempts. Please try again later."
);

// Registration OTP Resend
const otpResendLimiter = createLimiter(
  15,
  5,
  "Too many registration OTP requests. Please try again later."
);

// Forgot Password
const forgotPasswordLimiter = createLimiter(
  15,
  5,
  "Too many password reset requests. Please try again later."
);

// Reset Password OTP Verification
const resetOtpVerifyLimiter = createLimiter(
  5,
  5,
  "Too many reset OTP verification attempts. Please try again later."
);

// Reset Password
const resetPasswordLimiter = createLimiter(
  15,
  5,
  "Too many password reset attempts. Please try again later."
);

// Email Change OTP Request
const emailChangeRequestLimiter = createLimiter(
  15,
  5,
  "Too many email change requests. Please try again later."
);

// Email Change OTP Resend
const emailChangeResendLimiter = createLimiter(
  15,
  5,
  "Too many email change OTP requests. Please try again later."
);

// Email Change OTP Verification
const emailChangeVerifyLimiter = createLimiter(
  5,
  5,
  "Too many email change verification attempts. Please try again later."
);

export {
  loginLimiter,
  googleLoginLimiter,
  adminLoginLimiter,
  registerLimiter,
  otpVerifyLimiter,
  otpResendLimiter,
  forgotPasswordLimiter,
  resetOtpVerifyLimiter,
  resetPasswordLimiter,
  emailChangeRequestLimiter,
  emailChangeResendLimiter,
  emailChangeVerifyLimiter,
};