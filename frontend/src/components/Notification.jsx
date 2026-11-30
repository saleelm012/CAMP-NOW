import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const Notification = () => {

    const { notification } = useNotification();

    if (!notification) return null;

    const styles = {
        success: "bg-white border-green-200 text-green-700",
        error: "bg-white border-red-200 text-red-700",
        warning: "bg-white border-amber-200 text-amber-700"
    };

    const icons = {
        success: CheckCircle2,
        error: XCircle,
        warning: AlertTriangle
    };

    const Icon = icons[notification.type] || CheckCircle2;

    return (
        <div
            role="status"
            className={`fixed top-24 left-1/2 -translate-x-1/2 z-[9999]
            flex items-center gap-2 px-4 py-2.5
            border rounded-lg shadow-md text-sm font-medium
            w-max max-w-[90vw]
            ${styles[notification.type] || styles.success}`}
        >
            <Icon size={17} className="shrink-0" />

            <span>{notification.message}</span>
        </div>
    );
};

export default Notification;