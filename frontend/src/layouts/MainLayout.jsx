import { Outlet, useOutletContext } from "react-router-dom";

import Navbar from "../components/navbar/Navbar";
import Footer from "../components/footer/Footer";
import ScrollToTop from "../components/ScrollToTop";

import WishlistProvider from "../features/wishlist/context/WishlistProvider";
import CartProvider from "../features/cart/context/CartProvider";

function MainLayout() {
  const context = useOutletContext();

  return (
    <WishlistProvider>
      <CartProvider>
        <ScrollToTop />

        <Navbar />

        <Outlet context={context} />

        <Footer />
      </CartProvider>
    </WishlistProvider>
  );
}

export default MainLayout;
