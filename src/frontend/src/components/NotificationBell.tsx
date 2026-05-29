import { Bell } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { Notification } from "../types";
import type { NavTab } from "../types";
import { NotificationDropdown } from "./NotificationDropdown";

interface NotificationBellProps {
  notifications: Notification[];
  unreadCount: number;
  onNotificationClick: (tab: NavTab) => void;
  refetchNotifications: () => void;
  onMarkAllRead: () => void;
}

export function NotificationBell({
  notifications,
  unreadCount,
  onNotificationClick,
  refetchNotifications,
  onMarkAllRead,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleOpen = useCallback(() => {
    if (!open) {
      setOpen(true);
      if (unreadCount > 0) {
        onMarkAllRead();
      }
      refetchNotifications();
    } else {
      setOpen(false);
    }
  }, [open, unreadCount, onMarkAllRead, refetchNotifications]);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const displayCount = unreadCount > 99 ? "99+" : unreadCount;

  return (
    <div className="relative" data-ocid="notification.bell_container">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={handleOpen}
        data-ocid="notification.bell_button"
        className="relative flex items-center justify-center w-9 h-9 border border-border bg-card text-foreground hover:bg-secondary transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            className="notification-badge absolute -top-1.5 -right-1.5 min-w-[1.1rem] h-[1.1rem] px-0.5 text-[10px]"
            aria-hidden="true"
            data-ocid="notification.badge"
          >
            {displayCount}
          </span>
        )}
      </button>

      {open && (
        <NotificationDropdown
          notifications={notifications}
          onNavigate={(tab) => {
            onNotificationClick(tab);
            setOpen(false);
          }}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
