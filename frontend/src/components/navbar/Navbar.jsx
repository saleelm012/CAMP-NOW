import { useState, useEffect } from "react";
import {
  UserRound,
  ShoppingCart,
  Heart,
  ChevronDown,
  Package,
  MapPin,
  Lock,
  LogOut,
  Wallet,
} from "lucide-react";

import { Link, useNavigate, useLocation } from "react-router-dom";

import api from "../../axios/axios";

import useWishlist from "../../features/wishlist/hooks/useWishlist";
import useCart from "../../features/cart/hooks/useCart";

import ProductSearch from "../../features/product/components/ProductSearch";

function Navbar() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Global Search State

  const isShopPage = location.pathname === "/shop";

  const searchParams = new URLSearchParams(location.search);

  const search = isShopPage ? searchParams.get("search") || "" : "";

  // Global Search Handler

  const handleSearchChange = (value) => {
    const params = isShopPage
      ? new URLSearchParams(location.search)
      : new URLSearchParams();

    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }

    const query = params.toString();

    navigate(
      {
        pathname: "/shop",
        search: query ? `?${query}` : "",
      },
      {
        replace: isShopPage,
      },
    );
  };

  // Wishlist State

  const { wishlistCount, loading, error } = useWishlist();

  // Cart State

  const { cartCount, loading: cartLoading, error: cartError } = useCart();

  // Fetch User

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (error) {
        console.error("Failed to fetch user");
      }
    };

    fetchUser();
  }, []);

  // Logout

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");

      setIsDropdownOpen(false);

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0A0E17] shadow-lg shadow-black/25">
      {/* Decorative Stadium & Crimson Gradient Backdrop */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Base dark stadium-to-crimson gradient */}

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #0B1324 0%, #0A0D18 42%, #190B14 70%, #6B1024 88%, #981B32 100%)",
          }}
        />

        {/* Subtle left ambient stadium glow */}

        <div
          className="absolute -left-12 -top-12 h-40 w-64 rounded-full opacity-25 blur-2xl"
          style={{
            background:
              "radial-gradient(circle, rgba(148,163,184,0.45) 0%, transparent 70%)",
          }}
        />

        {/* Subtle right diagonal crimson pitch stripes */}

        <div
          className="absolute inset-y-0 right-0 w-80 opacity-35"
          style={{
            backgroundImage:
              "repeating-linear-gradient(125deg, rgba(0,0,0,0.35) 0px, rgba(0,0,0,0.35) 14px, transparent 14px, transparent 32px)",
          }}
        />
      </div>

      {/* Main Navbar Container */}

      <div className="relative mx-auto flex min-h-16 w-full max-w-[1920px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:min-h-18 sm:gap-4 sm:px-6 lg:flex-nowrap lg:px-8">
        {/* Store Name & Crest */}

        <div className="flex shrink-0 items-center justify-self-start">
          <Link
            to="/home"
            className="group inline-flex shrink-0 items-center gap-2.5 sm:gap-3"
          >
            {/* Football Shield Crest SVG */}

            <svg
              viewBox="0 0 40 44"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 shrink-0 drop-shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-9 sm:w-9"
              aria-hidden="true"
            >
              <path
                d="M20 2L5 7.5V20.5C5 30.2 11.4 38.8 20 42C28.6 38.8 35 30.2 35 20.5V7.5L20 2Z"
                fill="#0B111E"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />

              <path
                d="M20 5.2L8 9.6V20.4C8 28.4 13.2 35.6 20 38.4C26.8 35.6 32 28.4 32 20.4V9.6L20 5.2Z"
                stroke="#C81E3A"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />

              <circle
                cx="20"
                cy="20.5"
                r="6.8"
                fill="#FFFFFF"
                stroke="#0B111E"
                strokeWidth="1"
              />

              <path
                d="M20 16.5L22.6 18.4L21.6 21.5H18.4L17.4 18.4L20 16.5Z"
                fill="#0B111E"
              />

              <path
                d="M20 13.7V16.5M26.4 18.4L22.6 18.4M24 25.8L21.6 21.5M16 25.8L18.4 21.5M13.6 18.4L17.4 18.4"
                stroke="#0B111E"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>

            <span className="hidden h-7 w-px bg-white/25 sm:block" />

            <div className="leading-none">
              <span className="block text-sm font-extrabold uppercase tracking-wider text-white sm:text-lg sm:tracking-[0.08em]">
                CAMP <span className="text-[#C81E3A]">NOU</span>
              </span>

              <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.26em] text-neutral-300/80 sm:block">
                Football Store
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}

        <div className="flex shrink-0 items-center justify-center gap-3 sm:gap-7 lg:ml-6 lg:mr-auto lg:gap-8">
          <Link
            to="/home"
            className="relative py-2 text-xs font-semibold tracking-wide text-white/85 transition-colors duration-200 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.75 after:w-0 after:rounded-full after:bg-[#D11F3A] after:transition-all after:duration-200 hover:after:w-full sm:text-sm"
          >
            Home
          </Link>

          <Link
            to="/shop"
            className="relative py-2 text-xs font-semibold tracking-wide text-white/85 transition-colors duration-200 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.75 after:w-0 after:rounded-full after:bg-[#D11F3A] after:transition-all after:duration-200 hover:after:w-full sm:text-sm"
          >
            Shop
          </Link>

          <Link
            to="/categories"
            className="relative py-2 text-xs font-semibold tracking-wide text-white/85 transition-colors duration-200 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.75 after:w-0 after:rounded-full after:bg-[#D11F3A] after:transition-all after:duration-200 hover:after:w-full sm:text-sm"
          >
            Categories
          </Link>
        </div>

        {/* Global Search Bar */}

        <div className="order-last w-full min-w-0 pt-1 lg:order-0 lg:mx-4 lg:w-auto lg:max-w-sm lg:flex-1 lg:pt-0 xl:max-w-md">
          <ProductSearch search={search} onSearchChange={handleSearchChange} />
        </div>

        {/* Navigation Icons */}

        <div className="flex shrink-0 items-center justify-end gap-1.5 justify-self-end sm:gap-2.5">
          {/* Wishlist Button */}

          <button
            type="button"
            onClick={() => navigate("/wishlist")}
            aria-label={
              loading || error
                ? "Wishlist"
                : `Wishlist, ${wishlistCount} saved products`
            }
            className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/6 text-white/90 transition-all duration-200 hover:border-white/35 hover:bg-white/14 hover:text-white sm:h-10 sm:w-10"
          >
            <Heart size={17} strokeWidth={1.8} className="sm:h-4.5 sm:w-4.5" />

            {/* Wishlist Count Badge */}

            {!loading && !error && wishlistCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#C81E3A] px-1 text-[10px] font-bold text-white ring-2 ring-[#0A0E17]">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </button>

          {/* Shopping Cart Button */}

          <button
            type="button"
            onClick={() => navigate("/cart")}
            aria-label={
              cartLoading || cartError
                ? "Shopping Cart"
                : `Shopping Cart, ${cartCount} items`
            }
            className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/6 text-white/90 transition-all duration-200 hover:border-white/35 hover:bg-white/14 hover:text-white sm:h-10 sm:w-10"
          >
            <ShoppingCart
              size={17}
              strokeWidth={1.8}
              className="sm:h-4.5 sm:w-4.5"
            />

            {/* Cart Count Badge */}

            {!cartLoading && !cartError && cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#C81E3A] px-1 text-[10px] font-bold text-white ring-2 ring-[#0A0E17]">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>

          <div className="mx-0.5 hidden h-6 w-px bg-white/25 sm:block" />

          {/* Profile Dropdown */}

          <div className="relative">
            <button
              type="button"
              aria-label="Profile menu"
              aria-expanded={isDropdownOpen}
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/40 p-1 pr-2 text-white shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-white/35 hover:bg-black/55 sm:gap-2.5 sm:p-1 sm:pr-3"
            >
              <div className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-[#B91C32] text-white shadow-xs sm:h-8 sm:w-8">
                <UserRound size={15} strokeWidth={2} />
              </div>

              {user?.name && (
                <span className="hidden max-w-28 truncate text-xs font-semibold text-white/95 lg:inline sm:text-sm">
                  {user.name}
                </span>
              )}

              <ChevronDown
                size={14}
                className={`text-white/80 transition-transform duration-200 ${
                  isDropdownOpen ? "rotate-180 text-white" : ""
                }`}
              />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 top-full z-50 mt-3 w-64 rounded-2xl border border-white/15 bg-[#0E111B]/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-md">
                {user && (
                  <div className="mb-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                    <p className="truncate text-xs font-bold text-white">
                      {user.name}
                    </p>

                    <p className="mt-0.5 truncate text-[11px] text-neutral-400">
                      {user.email}
                    </p>
                  </div>
                )}

                <Link
                  to="/profile"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-200 transition-colors hover:bg-[#C81E3A]/20 hover:text-white"
                >
                  <UserRound size={17} className="text-[#E5A8B0]" />
                  <span>My Profile</span>
                </Link>

                {/* My Orders */}

                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate("/my-orders");
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-200 transition-colors hover:bg-[#C81E3A]/20 hover:text-white"
                >
                  <Package size={17} className="text-[#E5A8B0]" />
                  <span>My Orders</span>
                </button>

                {/* My Wallet */}

                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate("/wallet");
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-200 transition-colors hover:bg-[#C81E3A]/20 hover:text-white"
                >
                  <Wallet size={17} className="text-[#E5A8B0]" />
                  <span>My Wallet</span>
                </button>

                {/* My Addresses */}

                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    navigate("/profile/addresses");
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-200 transition-colors hover:bg-[#C81E3A]/20 hover:text-white"
                >
                  <MapPin size={17} className="text-[#E5A8B0]" />
                  <span>My Addresses</span>
                </button>

                {user && user.authProvider !== "google" && (
                  <Link
                    to="/profile/change-password"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-200 transition-colors hover:bg-[#C81E3A]/20 hover:text-white"
                  >
                    <Lock size={17} className="text-[#E5A8B0]" />
                    <span>Change Password</span>
                  </Link>
                )}

                <div className="my-1.5 border-t border-white/10" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/15 hover:text-red-300"
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
