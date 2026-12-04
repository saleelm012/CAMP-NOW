import { Outlet } from "react-router-dom";
import Navbar from "../components/navbar/Navbar";
import WishlistProvider from "../features/wishlist/context/WishlistProvider";

function MainLayout() {
  return (
    <WishlistProvider>
      <Navbar />
      <Outlet />
    </WishlistProvider>
  );
}

export default MainLayout;