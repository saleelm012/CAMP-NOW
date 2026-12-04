import { Outlet } from "react-router-dom";

import Navbar from "../components/navbar/Navbar";
import Footer from "../components/footer/Footer";

import WishlistProvider from "../features/wishlist/context/WishlistProvider";
import CartProvider from "../features/cart/context/CartProvider";

function MainLayout() {
  return (
    <WishlistProvider>
      <CartProvider>

        <Navbar />

        <Outlet />

        <Footer />

      </CartProvider>
    </WishlistProvider>
  );
}

export default MainLayout;