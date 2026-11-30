import User from "../models/User.js";
import generateOtp from "../utils/generateOtp.js";
import hashOtp from "../utils/hashOtp.js";
import sendOtpEmail from "../services/emailService.js";

// Get pending email change status
export const getEmailChangeStatus = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");

    const user = await User.findById(req.user._id).select(
      "isActive authProvider pendingEmail emailChangeOtpExpires emailChangeOtpLastSentAt"
    );

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (user.authProvider === "google") {
      return res.status(403).json({
        message: "Email change is not available for Google accounts",
      });
    }

    if (
      !user.pendingEmail ||
      !user.emailChangeOtpExpires ||
      !user.emailChangeOtpLastSentAt
    ) {
      return res.status(200).json({
        pending: false,
        message: "No pending email change request",
      });
    }

    const now = Date.now();

    const otpExpiresAt =
      user.emailChangeOtpExpires.getTime();

    if (otpExpiresAt <= now) {
      return res.status(200).json({
        pending: false,
        expired: true,
        message: "Email change request expired. Please start again.",
      });
    }

    const resendAvailableAt =
      user.emailChangeOtpLastSentAt.getTime() + 60000;

    const cooldown = Math.max(
      0,
      Math.ceil((resendAvailableAt - now) / 1000)
    );

    return res.status(200).json({
      pending: true,
      newEmail: user.pendingEmail,
      otpExpiresAt,
      resendAvailableAt,
      cooldown,
      serverTime: now,
    });

  } catch (error) {
    console.error("Email change status error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// Resend Email Change OTP
export const resendEmailChangeOtp = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (user.authProvider === "google") {
      return res.status(403).json({
        message: "Email change is not available for Google accounts",
      });
    }

    if (!user.pendingEmail || !user.emailChangeOtpLastSentAt) {
      return res.status(400).json({
        message: "No pending email change request",
      });
    }

    const now = Date.now();

    // Check pending request expiry
    if (
      !user.emailChangeOtpExpires ||
      user.emailChangeOtpExpires.getTime() <= now
    ) {
      return res.status(400).json({
        message: "Email change request expired. Please start again.",
      });
    }

    // Check 60-second cooldown
    const elapsedTime =
      now - user.emailChangeOtpLastSentAt.getTime();

    if (elapsedTime < 60 * 1000) {
      return res.status(429).json({
        message: "Please wait before requesting another OTP",
        retryAfter: Math.ceil((60000 - elapsedTime) / 1000),
      });
    }

    // Check email availability
    const existingUser = await User.findOne({
      email: user.pendingEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // Generate new OTP
    const otp = generateOtp();
    const hashedOtp = await hashOtp(otp);

    // Update OTP atomically
    const result = await User.updateOne(
      {
        _id: user._id,
        isActive: true,
        authProvider: "local",
        tokenVersion: user.tokenVersion,
        pendingEmail: user.pendingEmail,
        emailChangeOtpExpires: {
          $gt: new Date(now),
        },
        emailChangeOtpLastSentAt: {
          $lte: new Date(now - 60000),
        },
      },
      {
        $set: {
          emailChangeOtpHash: hashedOtp,
          emailChangeOtpAttempts: 0,
          emailChangeOtpLastSentAt: new Date(now),
        },
      }
    );

    if (result.modifiedCount !== 1) {
      return res.status(409).json({
        message: "Request changed or expired. Please try again.",
      });
    }

    // Send new OTP
    await sendOtpEmail(user.pendingEmail, otp);

    return res.status(200).json({
      message: "OTP resent successfully",
      cooldown: 60,
    });

  } catch (error) {
    console.error("Resend email change OTP error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};