import { useState, useEffect, useCallback } from "react";

const calculateRemaining = (expiresAt) => {
    return Math.max(
        0,
        Math.ceil((expiresAt - Date.now()) / 1000)
    );
};

const getStoredExpiry = (storageKey) => {
    if (!storageKey) return 0;

    try {
        const value = Number(localStorage.getItem(storageKey));

        return Number.isFinite(value) && value > Date.now()
            ? value
            : 0;
    } catch {
        return 0;
    }
};

const useOtpCountdown = (storageKey) => {

    const [countdown, setCountdown] = useState(() => ({
        key: storageKey,
        expiresAt: getStoredExpiry(storageKey)
    }));

    const expiresAt =
        countdown.key === storageKey
            ? countdown.expiresAt
            : getStoredExpiry(storageKey);

    const [currentTime, setCurrentTime] = useState(Date.now);

    const cooldown = Math.max(
        0,
        Math.ceil((expiresAt - currentTime) / 1000)
    );

    // Reload countdown when storage key changes
    useEffect(() => {

        setCountdown({
            key: storageKey,
            expiresAt: getStoredExpiry(storageKey)
        });

        setCurrentTime(Date.now());

    }, [storageKey]);

    // Countdown timer
    useEffect(() => {

        setCurrentTime(Date.now());

        if (calculateRemaining(expiresAt) === 0) return;

        const timer = setInterval(() => {

            setCurrentTime(Date.now());

            if (calculateRemaining(expiresAt) === 0) {
                clearInterval(timer);
            }

        }, 1000);

        return () => clearInterval(timer);

    }, [expiresAt, storageKey]);

    // Start or synchronize countdown
    const startCountdown = useCallback((seconds = 60) => {

        if (!storageKey) return;

        const duration = Number(seconds);

        if (!Number.isFinite(duration)) return;

        const now = Date.now();

        const endTime =
            now + Math.max(0, duration) * 1000;

        try {
            if (duration > 0) {
                localStorage.setItem(
                    storageKey,
                    String(endTime)
                );
            } else {
                localStorage.removeItem(storageKey);
            }
        } catch {
            // Continue countdown even if storage is unavailable
        }

        setCountdown({
            key: storageKey,
            expiresAt: endTime
        });

        setCurrentTime(now);

    }, [storageKey]);

    // Clear countdown
    const clearCountdown = useCallback(() => {

        if (storageKey) {
            try {
                localStorage.removeItem(storageKey);
            } catch {
                // Continue clearing local state
            }
        }

        setCountdown({
            key: storageKey,
            expiresAt: 0
        });

        setCurrentTime(Date.now());

    }, [storageKey]);

    return {
        cooldown,
        startCountdown,
        clearCountdown
    };
};

export default useOtpCountdown;