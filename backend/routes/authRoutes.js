import express from "express";

import {
  registerUser,
  loginUser,
  verifyRegistrationOtp,
  resendRegistrationOtp,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  updateProfile,
  uploadProfileImage,
  logoutUser,
  changePassword,
  requestEmailChangeOtp,
  verifyEmailChangeOtp,
} from "../controllers/authcontroller.js";

import {
  loginLimiter,
  googleLoginLimiter,
  registerLimiter,
  otpVerifyLimiter,
  otpResendLimiter,
  forgotPasswordLimiter,
  resetOtpVerifyLimiter,
  resetPasswordLimiter,
  emailChangeRequestLimiter,
  emailChangeResendLimiter,
  emailChangeVerifyLimiter,
} from "../middlewares/rateLimitMiddleware.js";

import protect from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

import { googleLogin } from "../controllers/googleAuthController.js";

import {
  resendEmailChangeOtp,
  getEmailChangeStatus,
} from "../controllers/emailChangeController.js";

const router = express.Router();

// Registration
router.post("/register", registerLimiter, registerUser);

router.post("/verify-otp", otpVerifyLimiter, verifyRegistrationOtp);

router.post("/resend-otp", otpResendLimiter, resendRegistrationOtp);

// Login
router.post("/login", loginLimiter, loginUser);

router.post("/google", googleLoginLimiter, googleLogin);

// Logout
router.post("/logout", logoutUser);

// Authenticated user
router.get("/me", protect, (req, res) => {
  const user = req.user;

  return res.status(200).json({
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profileImage: user.profileImage,
      authProvider: user.authProvider,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
    },
  });
});

// Forgot Password
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);

router.post("/verify-reset-otp", resetOtpVerifyLimiter, verifyResetOtp);

router.post("/reset-password", resetPasswordLimiter, resetPassword);

// Update Profile
router.patch("/profile", protect, updateProfile);

// Change Password
router.patch("/change-password", protect, changePassword);

// Profile Image
router.patch(
  "/profile/image",
  protect,
  upload.single("profileImage"),
  uploadProfileImage,
);

// Change Email Status
router.get(
  "/change-email/status",
  protect,
  getEmailChangeStatus,
);

// Change Email
router.post(
  "/change-email/request-otp",
  protect,
  emailChangeRequestLimiter,
  requestEmailChangeOtp,
);

router.post(
  "/change-email/verify-otp",
  protect,
  emailChangeVerifyLimiter,
  verifyEmailChangeOtp,
);

router.post(
  "/change-email/resend-otp",
  protect,
  emailChangeResendLimiter,
  resendEmailChangeOtp,
);

export default router;