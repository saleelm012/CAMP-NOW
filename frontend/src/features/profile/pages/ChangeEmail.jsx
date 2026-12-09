import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import api from "../../../axios/axios";

function ChangeEmail() {
  const navigate = useNavigate();

  const requestInProgress = useRef(false);

  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});

  const validateForm = () => {
    const errors = {};

    const normalizedEmail = newEmail.trim().toLowerCase();

    // Email validation
    if (!normalizedEmail) {
      errors.newEmail = "New email is required";
    } else if (normalizedEmail.length > 254) {
      errors.newEmail = "Email must not exceed 254 characters";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      errors.newEmail = "Enter a valid email address";
    }

    // Current password validation
    if (!currentPassword.trim()) {
      errors.currentPassword = "Current password is required";
    } else if (new TextEncoder().encode(currentPassword).length > 72) {
      errors.currentPassword = "Password must not exceed 72 bytes";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || requestInProgress.current) return;

    setError("");

    if (!validateForm()) return;

    const normalizedEmail = newEmail.trim().toLowerCase();

    requestInProgress.current = true;

    try {
      setLoading(true);

      const response = await api.post(
        "/auth/change-email/request-otp",
        {
          newEmail: normalizedEmail,
          currentPassword,
        }
      );

      // Store OTP countdown timestamp
      const cooldown = response.data.cooldown || 60;

      const expiresAt = Date.now() + cooldown * 1000;

      localStorage.setItem(
        `emailChangeOtpCooldown:${normalizedEmail}`,
        String(expiresAt)
      );

      navigate("/profile/verify-email-change", {
        state: {
          newEmail: normalizedEmail,
        },
      });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to send OTP"
      );

    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-xl space-y-6">
        {/* Back to Profile Link */}
        <div>
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-neutral-200/90 bg-white px-4 py-1.5 text-xs font-semibold text-neutral-600 shadow-2xs transition-all duration-200 hover:border-neutral-300 hover:text-neutral-900"
          >
            <ArrowLeft size={14} />
            <span>Back to Profile</span>
          </button>
        </div>

        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
              Change <span className="text-[#8B1D2C]">Email</span>
            </h1>

            <p className="mt-1 text-sm leading-relaxed text-neutral-500">
              Enter your new email address and current password to receive a
              verification OTP.
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:self-auto">
            <ShieldCheck size={13} />
            <span>OTP Verification</span>
          </span>
        </div>

        {/* Form Card */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
          {/* Brand Accent Bar */}
          <div
            aria-hidden="true"
            className="h-1.5 w-full"
            style={{
              background:
                "linear-gradient(90deg, #0B1324 0%, #8B1D2C 60%, #C81E3A 100%)",
            }}
          />

          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* New Email */}
              <div>
                <label
                  htmlFor="newEmail"
                  className="mb-2 block text-sm font-bold text-neutral-900"
                >
                  New Email Address
                </label>

                <div className="group relative">
                  <div
                    className={`pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center justify-center transition-colors ${
                      fieldErrors.newEmail
                        ? "text-red-500"
                        : "text-neutral-400 group-focus-within:text-[#8B1D2C]"
                    }`}
                  >
                    <Mail size={18} strokeWidth={1.8} />
                  </div>

                  <input
                    id="newEmail"
                    type="email"
                    value={newEmail}
                    onChange={(e) => {
                      setNewEmail(e.target.value);

                      setFieldErrors((prev) => ({
                        ...prev,
                        newEmail: "",
                      }));

                      setError("");
                    }}
                    placeholder="Enter your new email address"
                    autoComplete="email"
                    required
                    aria-invalid={!!fieldErrors.newEmail}
                    aria-describedby={
                      fieldErrors.newEmail ? "newEmail-error" : undefined
                    }
                    className={`h-11.5 w-full rounded-xl border bg-[#FBFBFC] pl-11 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all duration-200 focus:bg-white ${
                      fieldErrors.newEmail
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
                        : "border-neutral-200 hover:border-neutral-300 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/15"
                    }`}
                  />
                </div>

                {fieldErrors.newEmail && (
                  <p
                    id="newEmail-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                  >
                    <AlertCircle size={13} className="shrink-0" />
                    <span>{fieldErrors.newEmail}</span>
                  </p>
                )}
              </div>

              {/* Current Password */}
              <div className="border-t border-neutral-100 pt-5">
                <label
                  htmlFor="currentPassword"
                  className="mb-2 block text-sm font-bold text-neutral-900"
                >
                  Current Password
                </label>

                <div className="group relative">
                  <div
                    className={`pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center justify-center transition-colors ${
                      fieldErrors.currentPassword
                        ? "text-red-500"
                        : "text-neutral-400 group-focus-within:text-[#8B1D2C]"
                    }`}
                  >
                    <Lock size={18} strokeWidth={1.8} />
                  </div>

                  <input
                    id="currentPassword"
                    type={showPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);

                      setFieldErrors((prev) => ({
                        ...prev,
                        currentPassword: "",
                      }));

                      setError("");
                    }}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    required
                    aria-invalid={!!fieldErrors.currentPassword}
                    aria-describedby={
                      fieldErrors.currentPassword
                        ? "currentPassword-error"
                        : "currentPassword-help"
                    }
                    className={`h-11.5 w-full rounded-xl border bg-[#FBFBFC] pl-11 pr-12 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all duration-200 focus:bg-white ${
                      fieldErrors.currentPassword
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
                        : "border-neutral-200 hover:border-neutral-300 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/15"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {fieldErrors.currentPassword ? (
                  <p
                    id="currentPassword-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                  >
                    <AlertCircle size={13} className="shrink-0" />
                    <span>{fieldErrors.currentPassword}</span>
                  </p>
                ) : (
                  <p
                    id="currentPassword-help"
                    className="mt-1.5 text-xs text-neutral-400"
                  >
                    Required to verify your identity before updating your email.
                  </p>
                )}
              </div>

              {/* Error Alert */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  <AlertCircle size={16} className="shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-neutral-100 pt-5 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  disabled={loading}
                  className="flex h-11.5 w-full cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-700 transition-all duration-200 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-11.5 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B1324] text-sm font-bold text-white shadow-xs transition-all duration-200 hover:bg-[#8B1D2C] hover:shadow-md hover:shadow-[#8B1D2C]/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:flex-1"
                >
                  {loading ? "Sending OTP..." : "Send OTP"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangeEmail;