import { useState, useRef, useEffect, useLayoutEffect } from "react";

import { useLocation, useNavigationType } from "react-router-dom";

import { saveShopState, getShopState } from "../utils/shopState";

const useShopRestoration = () => {
  const location = useLocation();

  const navigationType = useNavigationType();

  const [savedState] = useState(() => {
    if (navigationType !== "POP") return null;

    return getShopState(location.key);
  });

  const [isRestoring, setIsRestoring] = useState(Boolean(savedState));

  const initialPageCount = savedState?.loadedPages || 1;

  const initialMobileFilters = savedState?.showMobileFilters || false;

  const restoredRef = useRef(false);

  useEffect(() => {
    const previousValue = window.history.scrollRestoration;

    window.history.scrollRestoration = "manual";

    return () => {
      window.history.scrollRestoration = previousValue;
    };
  }, []);

  const saveState = ({ loadedPages, showMobileFilters }) => {
    saveShopState(location.key, {
      scrollY: window.scrollY,
      loadedPages: Math.max(1, loadedPages),
      showMobileFilters,
    });
  };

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
    initialPageCount,
    initialMobileFilters,
    isRestoring,
    saveState,
    restoreScroll,
  };
};

export default useShopRestoration;
