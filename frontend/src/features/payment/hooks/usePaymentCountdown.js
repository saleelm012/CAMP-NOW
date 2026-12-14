import { useState, useEffect } from "react";

// Calculate Remaining Time

const getRemainingSeconds = (expiresAt) => {
  if (!expiresAt) return 0;

  const expiryTime = new Date(expiresAt).getTime();

  if (!Number.isFinite(expiryTime)) return 0;

  const difference = expiryTime - Date.now();

  return Math.max(0, Math.ceil(difference / 1000));
};

// Payment Countdown Hook

const usePaymentCountdown = (expiresAt) => {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getRemainingSeconds(expiresAt),
  );

  useEffect(() => {
    // Update Countdown

    const updateCountdown = () => {
      setRemainingSeconds(getRemainingSeconds(expiresAt));
    };

    // Initial Update

    updateCountdown();

    if (getRemainingSeconds(expiresAt) === 0) return;

    // Start Countdown Interval

    const intervalId = setInterval(() => {
      const remaining = getRemainingSeconds(expiresAt);

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        clearInterval(intervalId);
      }
    }, 1000);

    // Cleanup Interval

    return () => {
      clearInterval(intervalId);
    };
  }, [expiresAt]);

  // Calculate Minutes And Seconds

  const minutes = Math.floor(remainingSeconds / 60);

  const seconds = remainingSeconds % 60;

  // Format Countdown

  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(
    seconds,
  ).padStart(2, "0")}`;

  return {
    remainingSeconds,

    minutes,

    seconds,

    formattedTime,

    isExpired: remainingSeconds === 0,
  };
};

export default usePaymentCountdown;
