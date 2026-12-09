import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../../axios/axios";
import {
  Eye,
  EyeOff,
  Lock,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  AlertCircle,
} from "lucide-react";

function ChangePassword() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: "",
      ...(name === "newPassword" && {
        confirmPassword: "",
      }),
    }));

    setError("");
  };
  const validateForm = () => {
    const errors = {};

    const { currentPassword, newPassword, confirmPassword } = formData;

    // Current password validation
    if (!currentPassword.trim()) {
      errors.currentPassword = "Current password is required";
    } else if (new TextEncoder().encode(currentPassword).length > 72) {
      errors.currentPassword = "Password must not exceed 72 bytes";
    }

    // New password validation
    if (!newPassword.trim()) {
      errors.newPassword = "New password is required";
    } else if (newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    } else if (new TextEncoder().encode(newPassword).length > 72) {
      errors.newPassword = "Password must not exceed 72 bytes";
    } else if (currentPassword === newPassword) {
      errors.newPassword =
        "New password must be different from current password";
    }

    // Confirm password validation
    if (!confirmPassword.trim()) {
      errors.confirmPassword = "Confirm password is required";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      await api.patch("/auth/change-password", formData);

      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFC] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Back to Profile Link */}
        <div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-200/90 bg-white px-4 py-1.5 text-xs font-semibold text-neutral-600 shadow-2xs transition-all duration-200 hover:border-neutral-300 hover:text-neutral-900"
          >
            <ArrowLeft size={14} />
            <span>Back to Profile</span>
          </Link>
        </div>

        {/* Main Card */}
        <div className="overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-sm">
          {/* Stadium-to-Crimson Security Header */}
          <div className="relative overflow-hidden bg-[#0B1324] px-6 py-7 sm:px-8 sm:py-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(112deg, #0B1324 0%, #101526 45%, #3B0E1D 76%, #8B1D2C 100%)",
              }}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#C81E3A]/30 blur-3xl"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(125deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 14px, transparent 14px, transparent 32px)",
              }}
            />

            <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#C81E3A]/40 bg-[#C81E3A]/20 text-[#F4B4BF] backdrop-blur-xs">
                  <KeyRound size={22} />
                </span>

                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Change <span className="text-[#E5A8B0]">Password</span>
                  </h1>

                  <p className="mt-1 text-sm leading-relaxed text-neutral-300/85">
                    Update your account password to ensure your profile stays
                    secure.
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md sm:self-auto">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>Account Security</span>
              </div>
            </div>
          </div>

          {/* Form Body */}
          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Current Password */}
              <div>
                <label
                  htmlFor="currentPassword"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-700"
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
                    <Lock size={18} strokeWidth={1.9} />
                  </div>

                  <input
                    id="currentPassword"
                    type={showCurrentPassword ? "text" : "password"}
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    required
                    aria-invalid={!!fieldErrors.currentPassword}
                    aria-describedby={
                      fieldErrors.currentPassword
                        ? "currentPassword-error"
                        : undefined
                    }
                    className={`h-12 w-full rounded-xl border bg-neutral-50/70 pl-11 pr-12 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all duration-200 focus:bg-white ${
                      fieldErrors.currentPassword
                        ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
                        : "border-neutral-200 hover:border-neutral-300 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/15"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={
                      showCurrentPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {fieldErrors.currentPassword && (
                  <p
                    id="currentPassword-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                  >
                    <AlertCircle size={13} className="shrink-0" />
                    <span>{fieldErrors.currentPassword}</span>
                  </p>
                )}
              </div>

              <div className="space-y-5 border-t border-neutral-100 pt-5">
                {/* New Password */}
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    New Password
                  </label>

                  <div className="group relative">
                    <div
                      className={`pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center justify-center transition-colors ${
                        fieldErrors.newPassword
                          ? "text-red-500"
                          : "text-neutral-400 group-focus-within:text-[#8B1D2C]"
                      }`}
                    >
                      <Lock size={18} strokeWidth={1.9} />
                    </div>

                    <input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      placeholder="Enter new password (min. 8 characters)"
                      autoComplete="new-password"
                      required
                      aria-invalid={!!fieldErrors.newPassword}
                      aria-describedby={
                        fieldErrors.newPassword
                          ? "newPassword-error"
                          : "newPassword-help"
                      }
                      className={`h-12 w-full rounded-xl border bg-neutral-50/70 pl-11 pr-12 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all duration-200 focus:bg-white ${
                        fieldErrors.newPassword
                          ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
                          : "border-neutral-200 hover:border-neutral-300 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/15"
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                    >
                      {showNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {fieldErrors.newPassword ? (
                    <p
                      id="newPassword-error"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                    >
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{fieldErrors.newPassword}</span>
                    </p>
                  ) : (
                    <p
                      id="newPassword-help"
                      className="mt-1.5 text-xs text-neutral-400"
                    >
                      Must be at least 8 characters and at most 72 bytes.
                    </p>
                  )}
                </div>

                {/* Confirm New Password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-700"
                  >
                    Confirm New Password
                  </label>

                  <div className="group relative">
                    <div
                      className={`pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-center justify-center transition-colors ${
                        fieldErrors.confirmPassword
                          ? "text-red-500"
                          : "text-neutral-400 group-focus-within:text-[#8B1D2C]"
                      }`}
                    >
                      <Lock size={18} strokeWidth={1.9} />
                    </div>

                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your new password"
                      autoComplete="new-password"
                      required
                      aria-invalid={!!fieldErrors.confirmPassword}
                      aria-describedby={
                        fieldErrors.confirmPassword
                          ? "confirmPassword-error"
                          : undefined
                      }
                      className={`h-12 w-full rounded-xl border bg-neutral-50/70 pl-11 pr-12 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-all duration-200 focus:bg-white ${
                        fieldErrors.confirmPassword
                          ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
                          : "border-neutral-200 hover:border-neutral-300 focus:border-[#8B1D2C] focus:ring-2 focus:ring-[#8B1D2C]/15"
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {fieldErrors.confirmPassword && (
                    <p
                      id="confirmPassword-error"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
                    >
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{fieldErrors.confirmPassword}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-700"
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
                  className="flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-700 shadow-2xs transition-all duration-200 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1 sm:text-base"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/25 transition-all duration-200 hover:from-[#B51933] hover:to-[#741623] hover:shadow-lg hover:shadow-[#8B1D2C]/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:flex-1 sm:text-base"
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;
