import { useState, useRef, useCallback } from "react";
import api from "../../../axios/axios";
import { useNotification } from "../../../context/NotificationContext";
import useOtpCountdown from "../../../hooks/useOtpCountdown";

const useEmailChangeResend = (newEmail) => {

  const { showNotification } = useNotification();

  const storageKey = newEmail
    ? `emailChangeOtpCooldown:${newEmail}`
    : null;

  const {
    cooldown,
    startCountdown,
    clearCountdown,
  } = useOtpCountdown(storageKey);

  const [resendLoading, setResendLoading] = useState(false);
  const [resendError, setResendError] = useState("");

  const requestInProgress = useRef(false);

  // Synchronize countdown with backend
  const syncCountdown = useCallback((seconds) => {

    const remaining = Number(seconds);

    if (!Number.isFinite(remaining)) return;

    startCountdown(Math.max(0, remaining));

  }, [startCountdown]);

  // Resend OTP
  const resendOtp = async () => {

    if (
      !newEmail ||
      cooldown > 0 ||
      resendLoading ||
      requestInProgress.current
    ) {
      return false;
    }

    requestInProgress.current = true;

    try {

      setResendLoading(true);
      setResendError("");

      const response = await api.post(
        "/auth/change-email/resend-otp"
      );

      syncCountdown(response.data.cooldown ?? 60);

      showNotification(
        "OTP resent successfully",
        "success"
      );

      return true;

    } catch (error) {

      const retryAfter = Number(
        error.response?.data?.retryAfter ??
        error.response?.headers?.["retry-after"]
      );

      if (
        error.response?.status === 429 &&
        Number.isFinite(retryAfter) &&
        retryAfter > 0
      ) {
        syncCountdown(Math.ceil(retryAfter));
      }

      setResendError(
        error.response?.data?.message ||
        "Failed to resend OTP"
      );

      return false;

    } finally {

      requestInProgress.current = false;
      setResendLoading(false);

    }
  };

  const clearResendError = useCallback(() => {
    setResendError("");
  }, []);

  return {
    cooldown,
    resendLoading,
    resendError,
    resendOtp,
    syncCountdown,
    clearCountdown,
    clearResendError,
  };
};

export default useEmailChangeResend;