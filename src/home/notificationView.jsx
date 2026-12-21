
import { useEffect } from "react";

import "./notification.css";

export default function NotificationView({
    notification,
    onDismiss
}) {
    useEffect(() => {
        if (!notification) {
            return;
        }

        const timeoutId = window.setTimeout(() => {
            onDismiss();
        }, 3000);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [notification, onDismiss]);

    if (!notification) {
        return null;
    }

    return (
        <div
            key={notification.id}
            className="home-toast"
            role="status"
            aria-live="polite"
        >
            <div className="home-toast-content">
                <span className="home-toast-icon" aria-hidden="true">
                    ✓
                </span>

                <span className="home-toast-message">
                    {notification.message}
                </span>
            </div>

            <button
                type="button"
                className="home-toast-close"
                onClick={onDismiss}
                aria-label="Close notification"
            >
                ×
            </button>

            <div
                className="home-toast-progress-track"
                aria-hidden="true"
            >
                <div className="home-toast-progress-fill" />
            </div>
        </div>
    );
}
