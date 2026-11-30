import { createContext, useContext, useState, useEffect } from "react";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {

    const [notification, setNotification] = useState(null);

    const showNotification = (message, type = "success") => {
        setNotification({ message, type });
    };

    useEffect(() => {

        if (!notification) return;

        const timer = setTimeout(() => {
            setNotification(null);
        }, 3000);

        return () => clearTimeout(timer);

    }, [notification]);

    return (
        <NotificationContext.Provider
            value={{ notification, showNotification }}
        >
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotification = () => {
    return useContext(NotificationContext);
};