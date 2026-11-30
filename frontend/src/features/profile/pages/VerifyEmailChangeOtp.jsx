import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, RotateCcw } from "lucide-react";

import useEmailChangeResend from "../hooks/useEmailChangeResend";
import { useNotification } from "../../../context/NotificationContext";
import api from "../../../axios/axios";

// Recover pending email change request
function VerifyEmailChangeOtp() {
  const navigate = useNavigate();

  const [pendingRequest, setPendingRequest] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [statusError, setStatusError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchStatus = async () => {
      try {
        setCheckingStatus(true);
        setStatusError("");

        const response = await api.get(
          "/auth/change-email/status",
          {
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        const data = response.data;

        if (!data.pending) {
          setPendingRequest(null);

          setStatusError(
            data.message || "No pending email change request"
          );

          return;
        }

        const now = Date.now();

        setPendingRequest({
          newEmail: data.newEmail,

          expiresAt:
            now +
            Math.max(0, data.otpExpiresAt - data.serverTime),

          resendAt:
            now +
            Math.max(0, data.resendAvailableAt - data.serverTime),
        });

      } catch (error) {
        if (controller.signal.aborted) return;

        setStatusError(
          error.response?.data?.message ||
          "Failed to recover email change request"
        );

      } finally {
        if (!controller.signal.aborted) {
          setCheckingStatus(false);
        }
      }
    };

    fetchStatus();

    return () => controller.abort();

  }, [retryCount]);

  if (checkingStatus) {
    return (
      <div className="min-h-screen bg-[#FBFBFC] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-neutral-200 border-t-[#8B1D2C] rounded-full animate-spin mx-auto mb-4" />

          <p className="text-sm font-medium text-neutral-500">
            Checking verification status...
          </p>
        </div>
      </div>
    );
  }

  if (!pendingRequest || statusError) {
    return (
      <div className="min-h-screen bg-[#FBFBFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-neutral-200/90 rounded-2xl p-8 text-center shadow-xs">

          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Mail size={24} />
          </div>

          <h2 className="text-xl font-bold text-neutral-900 mb-2">
            Verification Required
          </h2>

          <p className="text-neutral-500 text-sm mb-6 leading-relaxed">
            {statusError ||
              "Please request an email change OTP before accessing verification."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/profile/change-email")}
            className="inline-flex items-center justify-center w-full h-11 bg-[#141414] text-white rounded-lg text-sm font-bold hover:bg-neutral-800 transition-colors shadow-xs cursor-pointer"
          >
            Change Email
          </button>

          <button
            type="button"
            onClick={() => setRetryCount((prev) => prev + 1)}
            className="w-full h-11 mt-3 border border-neutral-200 rounded-lg text-sm font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
          >
            Retry
          </button>

        </div>
      </div>
    );
  }

  return (
    <EmailChangeOtpForm
      key={pendingRequest.newEmail}
      pendingRequest={pendingRequest}
    />
  );
}


// OTP verification form
function EmailChangeOtpForm({ pendingRequest }) {
  const navigate = useNavigate();

  const { showNotification } = useNotification();

  const { newEmail, expiresAt, resendAt } = pendingRequest;

  const {
    cooldown,
    resendLoading,
    resendError,
    resendOtp,
    syncCountdown,
    clearCountdown,
    clearResendError,
  } = useEmailChangeResend(newEmail);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpError, setOtpError] = useState("");

  const [expired, setExpired] = useState(
    () => Date.now() >= expiresAt
  );

  const inputRefs = useRef([]);
  const verificationInProgress = useRef(false);

  const isBusy = loading || resendLoading;

  // Synchronize countdown with backend status
  useEffect(() => {
    const remaining = Math.max(
      0,
      Math.ceil((resendAt - Date.now()) / 1000)
    );

    syncCountdown(remaining);

  }, [resendAt, syncCountdown]);

  // Check OTP expiry
  useEffect(() => {
    const checkExpiry = () => {
      if (Date.now() >= expiresAt) {
        setExpired(true);
        clearCountdown();
        return true;
      }

      return false;
    };

    if (checkExpiry()) return;

    const timer = setInterval(() => {
      if (checkExpiry()) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);

  }, [expiresAt, clearCountdown]);

  // Focus first OTP input
  useEffect(() => {
    if (!expired) {
      inputRefs.current[0]?.focus();
    }
  }, [expired]);

  const clearErrors = () => {
    setOtpError("");
    setError("");
    clearResendError();
  };

  const handleDigitChange = (index, value) => {
    if (isBusy || expired) return;

    clearErrors();

    const cleanVal = value.replace(/\D/g, "");

    if (cleanVal.length > 1) {
      const pastedDigits = cleanVal.slice(0, 6).split("");
      const newOtp = [...otp];

      pastedDigits.forEach((digit, i) => {
        if (index + i < 6) {
          newOtp[index + i] = digit;
        }
      });

      setOtp(newOtp);

      const nextIdx = Math.min(
        index + pastedDigits.length,
        5
      );

      inputRefs.current[nextIdx]?.focus();

      return;
    }

    const newOtp = [...otp];

    newOtp[index] = cleanVal;

    setOtp(newOtp);

    if (cleanVal && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (isBusy || expired) return;

    if (e.key === "Backspace") {
      e.preventDefault();

      clearErrors();

      const newOtp = [...otp];

      if (!otp[index] && index > 0) {
        newOtp[index - 1] = "";

        setOtp(newOtp);

        inputRefs.current[index - 1]?.focus();

      } else {
        newOtp[index] = "";

        setOtp(newOtp);
      }

    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();

    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    if (isBusy || expired) return;

    const pasteData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (pasteData) {
      clearErrors();

      const newOtp = pasteData.split("");

      while (newOtp.length < 6) {
        newOtp.push("");
      }

      setOtp(newOtp);

      inputRefs.current[
        Math.min(pasteData.length, 5)
      ]?.focus();
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (
      isBusy ||
      expired ||
      cooldown > 0 ||
      !newEmail ||
      verificationInProgress.current
    ) {
      return;
    }

    if (Date.now() >= expiresAt) {
      setExpired(true);
      clearCountdown();
      return;
    }

    clearErrors();

    const success = await resendOtp();

    if (success) {
      setOtp(["", "", "", "", "", ""]);

      requestAnimationFrame(() => {
        inputRefs.current[0]?.focus();
      });
    }
  };

  // Verify email change OTP
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      isBusy ||
      expired ||
      !newEmail ||
      verificationInProgress.current
    ) {
      return;
    }

    if (Date.now() >= expiresAt) {
      setExpired(true);
      clearCountdown();
      return;
    }

    clearErrors();

    const otpString = otp.join("");

    if (!otpString) {
      setOtpError("OTP is required");

      inputRefs.current[0]?.focus();

      return;
    }

    if (!/^\d{6}$/.test(otpString)) {
      setOtpError("Enter a valid 6-digit OTP");

      return;
    }

    verificationInProgress.current = true;

    try {
      setLoading(true);

      const response = await api.post(
        "/auth/change-email/verify-otp",
        {
          otp: otpString,
        }
      );

      clearCountdown();

      showNotification(
        response.data.message ||
          "Email changed successfully",
        "success"
      );

      navigate("/login", {
        replace: true,
      });

    } catch (error) {
      setError(
        error.response?.data?.message ||
          "OTP verification failed"
      );

    } finally {
      verificationInProgress.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFC] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto">

        {/* Back Button */}
        <div className="mb-4">
          <button
            type="button"
            disabled={isBusy}
            onClick={() =>
              navigate("/profile/change-email")
            }
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft size={16} />

            <span>Back to Change Email</span>
          </button>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 mb-1">
            Verify New{" "}
            <span className="text-[#8B1D2C]">
              Email
            </span>
          </h1>

          <p className="text-neutral-500 text-sm sm:text-base leading-relaxed">
            Enter the 6-digit verification code sent to{" "}
            <strong className="text-neutral-900 font-semibold break-all">
              {newEmail}
            </strong>
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-xs p-6 sm:p-8">

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
            noValidate
          >
            <div>
              <label className="block text-sm sm:text-base font-bold text-neutral-900 mb-3">
                Verification Code
              </label>

              {/* OTP Input Boxes */}
              <div
                className="flex items-center justify-between gap-2 sm:gap-3"
                onPaste={handlePaste}
              >
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={digit}
                    disabled={isBusy || expired}
                    onChange={(e) =>
                      handleDigitChange(
                        idx,
                        e.target.value
                      )
                    }
                    onKeyDown={(e) =>
                      handleKeyDown(idx, e)
                    }
                    autoComplete={
                      idx === 0
                        ? "one-time-code"
                        : "off"
                    }
                    aria-label={`Digit ${idx + 1}`}
                    aria-invalid={!!otpError}
                    aria-describedby={
                      otpError
                        ? "otp-error"
                        : undefined
                    }
                    className={`w-11 h-13 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-bold bg-white border rounded-lg sm:rounded-xl text-neutral-900 outline-none transition-all duration-200 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed ${
                      otpError
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                        : "border-neutral-200 hover:border-neutral-300 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
                    }`}
                  />
                ))}
              </div>

              {/* OTP Validation Error */}
              {otpError && (
                <p
                  id="otp-error"
                  role="alert"
                  className="text-red-600 text-xs mt-2"
                >
                  {otpError}
                </p>
              )}
            </div>

            {/* Expiry Alert */}
            {expired && (
              <p
                role="alert"
                className="text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-lg text-sm font-medium"
              >
                Email change request expired. Please start again.
              </p>
            )}

            {/* API Error Alert */}
            {!expired && (error || resendError) && (
              <p
                role="alert"
                className="text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-lg text-sm font-medium"
              >
                {error || resendError}
              </p>
            )}

            {/* Verify Button */}
            {expired ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  navigate("/profile/change-email")
                }
                className="w-full h-12 sm:h-13 bg-[#141414] text-white rounded-lg text-sm sm:text-base font-bold cursor-pointer hover:bg-neutral-800 transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                Start Again
              </button>
            ) : (
              <button
                type="submit"
                disabled={isBusy}
                className="w-full h-12 sm:h-13 bg-[#141414] text-white rounded-lg text-sm sm:text-base font-bold cursor-pointer transition-all duration-200 hover:bg-neutral-800 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm flex items-center justify-center"
              >
                {loading
                  ? "Verifying..."
                  : "Verify Email"}
              </button>
            )}

            {/* Secondary Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">

              {/* Resend OTP Button */}
              <button
                type="button"
                disabled={isBusy || expired || cooldown > 0}
                onClick={handleResendOtp}
                className="w-full sm:flex-1 h-11 bg-white border border-neutral-200 text-neutral-800 rounded-lg text-sm font-semibold cursor-pointer transition-all duration-200 hover:bg-neutral-50 hover:border-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs flex items-center justify-center gap-1.5"
              >
                <RotateCcw
                  size={15}
                  className={
                    resendLoading
                      ? "animate-spin"
                      : ""
                  }
                />

                <span>
                  {expired
                    ? "OTP Expired"
                    : resendLoading
                      ? "Sending..."
                      : cooldown > 0
                        ? `Resend OTP in ${cooldown}s`
                        : "Resend OTP"}
                </span>
              </button>

              {/* Cancel Button */}
              <button
                type="button"
                disabled={isBusy}
                onClick={() => navigate("/profile")}
                className="w-full sm:flex-1 h-11 bg-white border border-neutral-200 text-neutral-800 rounded-lg text-sm font-semibold cursor-pointer transition-all duration-200 hover:bg-neutral-50 hover:border-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs flex items-center justify-center"
              >
                Cancel
              </button>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmailChangeOtp;