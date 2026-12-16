import { useState, useEffect, useRef } from "react";
import {
  User,
  Mail,
  Phone,
  Camera,
  Edit3,
  Check,
  MapPin,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import api from "../../../axios/axios";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../../context/NotificationContext";
import profileBanner from "../../../assets/profile-banner.jpg";

const SERVER_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [imageError, setImageError] = useState(false);
  const { showNotification } = useNotification();

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/me");

        if (cancelled) return;

        setUser(response.data.user);
      } catch (err) {
        if (cancelled) return;

        setError(err.response?.data?.message || "Failed to fetch profile");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleImageUpload = async (e) => {
    if (uploading) return;

    const file = e.target.files?.[0];

    if (!file) return;

    setUploadError("");

    // File type validation
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Only JPG, PNG and WEBP images are allowed");

      e.target.value = "";
      return;
    }

    // Empty file validation
    if (file.size === 0) {
      setUploadError("Selected image is empty");

      e.target.value = "";
      return;
    }

    // File size validation
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("Image size must not exceed 2 MB");

      e.target.value = "";
      return;
    }

    const formData = new FormData();

    formData.append("profileImage", file);

    try {
      setUploading(true);

      const response = await api.patch("/auth/profile/image", formData);

      setUser((prev) => ({
        ...prev,
        ...response.data.user,
      }));

      setImageError(false);

      showNotification("Profile image updated successfully", "success");
    } catch (err) {
      setUploadError(err.response?.data?.message || "Image upload failed");
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Loading Skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBFBFC] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-8 w-44 animate-pulse rounded-lg bg-neutral-200" />
              <div className="h-4 w-64 animate-pulse rounded-md bg-neutral-100" />
            </div>
            <div className="h-10 w-32 animate-pulse rounded-xl bg-neutral-200" />
          </div>

          <div className="animate-pulse overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-xs">
            <div className="h-32 bg-neutral-200 sm:h-40" />

            <div className="px-6 pb-8 sm:px-8">
              <div className="-mt-14 mb-8 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end">
                <div className="h-24 w-24 rounded-2xl border-4 border-white bg-neutral-200 sm:h-28 sm:w-28" />
                <div className="space-y-2.5 pb-1">
                  <div className="h-7 w-44 rounded-lg bg-neutral-200" />
                  <div className="h-4 w-52 rounded-md bg-neutral-100" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
                <div className="h-20 rounded-2xl bg-neutral-100" />
                <div className="h-20 rounded-2xl bg-neutral-100" />
                <div className="h-20 rounded-2xl bg-neutral-100 md:col-span-2" />
                <div className="h-20 rounded-2xl bg-neutral-100 md:col-span-2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Profile Fetch Error
  if (error || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBFBFC] p-6">
        <div className="w-full max-w-md rounded-3xl border border-neutral-200/90 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C81E3A]/15 bg-[#8B1D2C]/8 text-[#8B1D2C]">
            <AlertCircle size={26} />
          </div>

          <h2 className="mb-2 text-xl font-extrabold tracking-tight text-neutral-900">
            Profile Error
          </h2>

          <p
            role="alert"
            className="mb-6 text-sm leading-relaxed text-neutral-500"
          >
            {error || "Profile not found"}
          </p>

          <button
            type="button"
            onClick={() => navigate("/login", { replace: true })}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/25 transition-all duration-200 hover:from-[#B51933] hover:to-[#741623]"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6F8] px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Top Header Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-neutral-900 sm:text-2xl">
              My <span className="text-[#8B1D2C]">Profile</span>
            </h1>

            <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
              Manage your account details and personal preferences.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/profile/edit")}
            disabled={uploading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl bg-[#0B1324] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all duration-200 hover:bg-[#8B1D2C] hover:shadow-md hover:shadow-[#8B1D2C]/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <Edit3 size={15} />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Main Profile Card */}
        <div className="rounded-3xl border border-neutral-200/80 bg-white shadow-sm">
          {/* Stadium Header Banner */}
          <div className="relative rounded-t-3xl bg-[#070E1D] px-5 pb-6 pt-5 sm:px-8 sm:pb-6 sm:pt-7">
            {/* Clipped Background Image & Gradient Overlays */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-3xl"
            >
              <img
                src={profileBanner}
                alt=""
                className="h-full w-full object-cover object-[center_32%] opacity-90"
              />

              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(95deg, #070E1D 0%, #091326 42%, rgba(9,19,38,0.68) 68%, rgba(126,19,38,0.34) 100%)",
                }}
              />

              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 92% 78%, rgba(185,28,58,0.45) 0%, rgba(139,29,44,0.18) 38%, transparent 70%)",
                }}
              />
            </div>

            {/* Verified Account Badge (Top-Right) */}
            <div className="relative z-20 mb-4 flex justify-end sm:mb-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#091224]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm backdrop-blur-md">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full ${
                    user.isEmailVerified
                      ? "bg-[#10B981] text-[#070E1D]"
                      : "bg-amber-400 text-[#070E1D]"
                  }`}
                >
                  <Check size={10} strokeWidth={3.2} />
                </span>

                <span>
                  {user.isEmailVerified
                    ? "Verified Account"
                    : "Unverified Account"}
                </span>
              </div>
            </div>

            {/* Avatar + Name + Subtitle Inside Banner */}
            <div className="relative z-20 flex flex-col items-center gap-4 text-center sm:-mt-1 sm:flex-row sm:items-center sm:gap-6 sm:text-left">
              {/* Profile Picture */}
              <div className="relative h-24 w-24 shrink-0 sm:-mb-9 sm:h-28 sm:w-28">
                <div className="h-full w-full overflow-hidden rounded-full border-4 border-white bg-[#0B1324] shadow-xl ring-1 ring-black/15">
                  <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-neutral-100 to-neutral-200/80 text-neutral-400">
                    {user.profileImage && !imageError ? (
                      <img
                        src={
                          /^https?:\/\//i.test(user.profileImage)
                            ? user.profileImage
                            : `${SERVER_URL}${user.profileImage}`
                        }
                        alt="Profile"
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User size={44} strokeWidth={1.6} />
                    )}
                  </div>

                  {/* Uploading Spinner */}
                  {uploading && (
                    <div
                      role="status"
                      className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-xs"
                    >
                      <div className="mb-1 h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />

                      <span className="text-[10px] font-bold tracking-wide">
                        Uploading
                      </span>
                    </div>
                  )}
                </div>

                {/* Camera Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  aria-label="Change profile photo"
                  title="Change profile photo"
                  className="absolute -bottom-0.5 -right-0.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#0F172A] text-white shadow-md transition-all duration-200 hover:scale-105 hover:bg-[#8B1D2C] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:h-9 sm:w-9"
                >
                  <Camera size={14} strokeWidth={2.2} />
                </button>

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </div>

              {/* User Name & Account Type */}
              <div className="min-w-0 sm:pb-2">
                <h2 className="truncate text-2xl font-extrabold tracking-tight text-white sm:text-[28px] sm:leading-tight">
                  {user.name}
                </h2>

                <p className="mt-1.5 inline-flex items-center justify-center gap-2 text-xs font-medium text-neutral-200/90 sm:justify-start sm:text-sm">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#C81E3A]" />
                  Customer Account • Football Store
                </p>
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div className="px-5 pb-7 pt-6 sm:px-8 sm:pb-8 sm:pt-9">
            {/* Image Upload Error */}
            {uploadError && (
              <div
                role="alert"
                className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-700"
              >
                <AlertCircle size={16} className="shrink-0 text-red-600" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Details Section */}
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-4.5 w-1 rounded-full bg-[#8B1D2C]"
                />
                <h3 className="text-base font-bold tracking-tight text-neutral-900">
                  Personal Information
                </h3>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Full Name Tile */}
                <div className="flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-[#FBFBFC] px-4 py-4 transition-all duration-200 hover:border-neutral-300/90 hover:bg-white hover:shadow-xs sm:px-5 sm:py-4.5">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
                      <User size={19} strokeWidth={1.9} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-neutral-500">
                        Full Name
                      </p>

                      <p className="mt-0.5 truncate text-sm font-bold text-neutral-900 sm:text-[15px]">
                        {user.name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Phone Number Tile */}
                <div className="flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-[#FBFBFC] px-4 py-4 transition-all duration-200 hover:border-neutral-300/90 hover:bg-white hover:shadow-xs sm:px-5 sm:py-4.5">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
                      <Phone size={19} strokeWidth={1.9} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-neutral-500">
                        Phone Number
                      </p>

                      <p className="mt-0.5 truncate text-sm font-bold text-neutral-900 sm:text-[15px]">
                        {user.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Email Address Tile */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-[#FBFBFC] px-4 py-4 transition-all duration-200 hover:border-neutral-300/90 hover:bg-white hover:shadow-xs sm:flex-row sm:items-center sm:px-5 sm:py-4.5 md:col-span-2">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
                      <Mail size={19} strokeWidth={1.9} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-neutral-500">
                        Email Address
                      </p>

                      <p className="mt-0.5 break-all text-sm font-bold text-neutral-900 sm:text-[15px]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pl-15 sm:shrink-0 sm:pl-0">
                    {/* Change Email */}
                    {user.authProvider !== "google" && (
                      <button
                        type="button"
                        onClick={() => navigate("/profile/change-email")}
                        disabled={uploading}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#F5CBD3] bg-[#FDF0F2] px-3.5 py-1.5 text-xs font-bold text-[#8B1D2C] transition-all duration-200 hover:border-[#8B1D2C] hover:bg-[#8B1D2C] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span>Change Email</span>
                        <ChevronRight size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Saved Addresses Tile */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-[#FBFBFC] px-4 py-4 transition-all duration-200 hover:border-neutral-300/90 hover:bg-white hover:shadow-xs sm:flex-row sm:items-center sm:px-5 sm:py-4.5 md:col-span-2">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
                      <MapPin size={19} strokeWidth={1.9} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-neutral-500">
                        Delivery Addresses
                      </p>

                      <p className="mt-0.5 text-sm font-bold text-neutral-900 sm:text-[15px]">
                        Saved Addresses
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/profile/addresses")}
                    disabled={uploading}
                    className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-lg border border-[#F5CBD3] bg-[#FDF0F2] px-4 py-1.5 text-xs font-bold text-[#8B1D2C] transition-all duration-200 hover:border-[#8B1D2C] hover:bg-[#8B1D2C] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
                  >
                    <span>Manage Addresses</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
