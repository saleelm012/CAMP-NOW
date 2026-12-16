import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import VerifyOtp from "./features/auth/pages/VerifyOtp";
import Home from "./features/home/pages/Home";
import ProtectedRoute from "./features/auth/components/ProtectedRoute";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import VerifyResetOtp from "./features/auth/pages/VerifyResetOtp";
import ResetPassword from "./features/auth/pages/ResetPassword";
import Profile from "./features/profile/pages/Profile";
import EditProfile from "./features/profile/pages/EditProfile";
import MainLayout from "./layouts/MainLayout";
import ChangePassword from "./features/profile/pages/ChangePassword";
import ChangeEmail from "./features/profile/pages/ChangeEmail";
import VerifyEmailChangeOtp from "./features/profile/pages/VerifyEmailChangeOtp";
import Addresses from "./features/profile/pages/Addresses";
import AddAddress from "./features/profile/pages/AddAddress";
import EditAddress from "./features/profile/pages/EditAddress";
import PublicRoute from "./features/auth/components/PublicRoute";

import AdminLogin from "./features/admin/pages/AdminLogin";
import AdminDashboard from "./features/admin/pages/AdminDashboard";
import AdminProtectedRoute from "./features/admin/components/AdminProtectedRoute";
import AdminPublicRoute from "./features/admin/components/AdminPublicRoute";
import AdminLayout from "./features/admin/layouts/AdminLayout";
import AdminUsers from "./features/admin/pages/AdminUsers";
import Categories from "./features/admin/pages/Categories";
import Products from "./features/admin/pages/Products";
import AddProduct from "./features/admin/pages/AddProduct";
import EditProduct from "./features/admin/pages/EditProduct";
import Offers from "./features/admin/pages/Offers";

// Admin Order Management
import AdminOrders from "./features/admin/orders/pages/AdminOrders";
import AdminOrderDetails from "./features/admin/orders/pages/AdminOrderDetails";

import Wishlist from "./features/wishlist/pages/Wishlist";
import Cart from "./features/cart/pages/Cart";

// Customer Checkout
import Checkout from "./features/checkout/pages/Checkout";

// Customer Orders
import OrderSuccess from "./features/orders/pages/OrderSuccess";
import MyOrders from "./features/orders/pages/MyOrders";
import OrderDetails from "./features/orders/pages/OrderDetails";

// Customer Wallet
import Wallet from "./features/wallet/pages/Wallet";

// Customer Categories
import CustomerCategories from "./features/category/pages/Categories";

// Customer Products
import Shop from "./features/product/pages/Shop";
import ProductDetails from "./features/product/pages/ProductDetails";

import { NotificationProvider } from "./context/NotificationContext";
import Notification from "./components/Notification";

function App() {
  return (
    <NotificationProvider>
      <BrowserRouter>
        <Notification />

        <Routes>
          {/* Root Route */}

          <Route path="/" element={<Navigate to="/home" replace />} />

          {/* Customer Public Routes */}

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route path="/verify-otp" element={<VerifyOtp />} />

          {/* Customer Protected Routes */}

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/home" element={<Home />} />

              {/* Customer Categories */}

              <Route path="/categories" element={<CustomerCategories />} />

              {/* Customer Product Listing */}

              <Route path="/shop" element={<Shop />} />

              <Route path="/wishlist" element={<Wishlist />} />

              <Route path="/cart" element={<Cart />} />

              {/* Customer Checkout */}

              <Route path="/checkout" element={<Checkout />} />

              {/* Customer Order Success */}

              <Route path="/order-success" element={<OrderSuccess />} />

              {/* Customer My Orders */}

              <Route path="/my-orders" element={<MyOrders />} />

              {/* Customer Order Details */}

              <Route path="/orders/:orderId" element={<OrderDetails />} />

              {/* Customer Wallet */}

              <Route path="/wallet" element={<Wallet />} />

              {/* Customer Product Details */}

              <Route path="/products/:id" element={<ProductDetails />} />

              <Route path="/profile" element={<Profile />} />

              <Route path="/profile/edit" element={<EditProfile />} />

              <Route path="/profile/addresses" element={<Addresses />} />

              <Route path="/profile/addresses/add" element={<AddAddress />} />

              <Route
                path="/profile/addresses/edit/:addressId"
                element={<EditAddress />}
              />

              <Route
                path="/profile/change-password"
                element={<ChangePassword />}
              />

              <Route path="/profile/change-email" element={<ChangeEmail />} />

              <Route
                path="/profile/verify-email-change"
                element={<VerifyEmailChangeOtp />}
              />
            </Route>
          </Route>

          {/* Forgot Password Routes */}

          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route path="/verify-reset-otp" element={<VerifyResetOtp />} />

          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Admin Public Routes */}

          <Route element={<AdminPublicRoute />}>
            <Route path="/admin/login" element={<AdminLogin />} />
          </Route>

          {/* Admin Protected Routes */}

          <Route element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              <Route path="/admin/users" element={<AdminUsers />} />

              <Route path="/admin/categories" element={<Categories />} />

              <Route path="/admin/products" element={<Products />} />

              <Route path="/admin/products/add" element={<AddProduct />} />

              <Route
                path="/admin/products/edit/:id"
                element={<EditProduct />}
              />

              {/* Offer Management */}

              <Route path="/admin/offers" element={<Offers />} />

              {/* Admin Order Management */}

              <Route path="/admin/orders" element={<AdminOrders />} />

              {/* Admin Order Details */}

              <Route
                path="/admin/orders/:orderId"
                element={<AdminOrderDetails />}
              />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </NotificationProvider>
  );
}

export default App;
