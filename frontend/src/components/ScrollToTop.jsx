import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    // Preserve Shop Back Navigation Scroll Restoration

    if (navigationType === "POP" && pathname === "/shop") {
      return;
    }

    // Reset Scroll Position

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname, navigationType]);

  return null;
};

export default ScrollToTop;
