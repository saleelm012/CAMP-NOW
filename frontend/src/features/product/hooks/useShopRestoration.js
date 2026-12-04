import { useState, useRef, useEffect } from "react";

import { useLocation, useNavigationType } from "react-router-dom";

import { saveShopState, getShopState } from "../utils/shopState";

const useShopRestoration = () => {
  const location = useLocation();

  const navigationType = useNavigationType();

  // Get Previously Saved Shop State

  const [savedState] = useState(() => {
    if (navigationType !== "POP") return null;

    return getShopState(location.key);
  });

  // Restoration Status

  const [isRestoring, setIsRestoring] = useState(Boolean(savedState));

  // Initial Values

  const initialPage = savedState?.currentPage || 1;

  const initialMobileFilters = savedState?.showMobileFilters || false;

  const initialSearch = savedState?.search || "";

  const initialSort = savedState?.sort || "latest";

  const initialPriceRange = savedState?.priceRange || null;

  // Prevent Duplicate Scroll Restoration

  const restoredRef = useRef(false);

  // Disable Browser Automatic Scroll Restoration

  useEffect(() => {
    const previousValue = window.history.scrollRestoration;

    window.history.scrollRestoration = "manual";

    return () => {
      window.history.scrollRestoration = previousValue;
    };
  }, []);

  // Save Current Shop State

  const saveState = ({
    currentPage,
    showMobileFilters,
    search,
    sort,
    priceRange,
  }) => {
    saveShopState(location.key, {
      scrollY: window.scrollY,
      currentPage: Math.max(1, currentPage || 1),
      showMobileFilters,
      search,
      sort,
      priceRange,
    });
  };

  // Restore Previous Scroll Position

  const restoreScroll = () => {
    if (!savedState || restoredRef.current) return;

    restoredRef.current = true;

    window.scrollTo({
      top: savedState.scrollY,
      left: 0,
      behavior: "instant",
    });

    setIsRestoring(false);
  };

  return {
    initialPage,
    initialMobileFilters,
    initialSearch,
    initialSort,
    initialPriceRange,
    isRestoring,
    saveState,
    restoreScroll,
  };
};

export default useShopRestoration;
