import { useEffect, useRef } from "react";
import type { NavTab, Notification } from "../types";

interface NotificationDropdownProps {
  notifications: Notification[];
  onNavigate: (tab: NavTab) => void;
  onClose: () => void;
}

function getEventLabel(
  eventType: Notification["eventType"],
  message: string,
): string {
  switch (eventType.__kind__) {
    case "deviationCreated":
      return "Deviation Created";
    case "deviationStatusChanged":
      return "Deviation Status Changed";
    case "investigationAssigned":
      return "Investigation Assigned";
    case "investigationCommentAdded":
      return "Investigation Comment";
    case "capaCreated":
      return "CAPA Created";
    case "capaStatusChanged":
      return "CAPA Status Changed";
    case "capaDeadlineApproaching":
      return "CAPA Deadline Approaching";
    case "capaOverdue":
      return "CAPA Overdue";
    case "newUserPendingApproval":
      return "New User Registration Pending Approval";
    case "slaApproaching":
      return `SLA Deadline Approaching — Deviation #${eventType.slaApproaching.deviationId}`;
    case "slaBreached":
      return `SLA Deadline Breached — Deviation #${eventType.slaBreached.deviationId}`;
    case "escalationTriggered":
      return `Deviation #${eventType.escalationTriggered.deviationId} Auto-Escalated`;
    case "eSignatureRevoked":
      return `E-Signature Revoked on ${eventType.eSignatureRevoked.recordType} #${eventType.eSignatureRevoked.recordId}`;
    default:
      return message;
  }
}

function getEventTab(eventType: Notification["eventType"]): NavTab {
  switch (eventType.__kind__) {
    case "deviationCreated":
    case "deviationStatusChanged":
    case "slaApproaching":
    case "slaBreached":
    case "escalationTriggered":
      return "deviations";
    case "investigationAssigned":
    case "investigationCommentAdded":
      return "investigations";
    case "capaCreated":
    case "capaStatusChanged":
    case "capaDeadlineApproaching":
    case "capaOverdue":
    case "eSignatureRevoked":
      return "capa";
    case "newUserPendingApproval":
      return "deviations";
    default:
      return "reports";
  }
}

function getEventDot(eventType: Notification["eventType"]): string {
  switch (eventType.__kind__) {
    case "deviationCreated":
    case "deviationStatusChanged":
      return "bg-accent";
    case "investigationAssigned":
    case "investigationCommentAdded":
      return "bg-warning";
    case "capaCreated":
    case "capaStatusChanged":
      return "bg-primary";
    case "capaDeadlineApproaching":
    case "capaOverdue":
    case "slaBreached":
      return "bg-destructive";
    case "slaApproaching":
    case "escalationTriggered":
      return "bg-destructive/60";
    case "newUserPendingApproval":
      return "bg-primary";
    case "eSignatureRevoked":
      return "bg-destructive";
    default:
      return "bg-muted-foreground";
  }
}

function formatRelativeTime(timestampNs: bigint): string {
  const ms = Number(timestampNs / 1_000_000n);
  const diffMs = Date.now() - ms;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function NotificationDropdown({
  notifications,
  onNavigate,
  onClose,
}: NotificationDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const sorted = [...notifications].sort((a, b) =>
    Number(b.timestamp - a.timestamp),
  );

  return (
    <div
      ref={dropdownRef}
      aria-label="Notifications"
      data-ocid="notification.dialog"
      className="absolute right-0 top-full mt-1 w-80 bg-card border border-border z-50 overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-border bg-secondary">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground font-display">
          Notifications
        </span>
      </div>

      {/* List */}
      <div className="overflow-y-auto max-h-80" data-ocid="notification.list">
        {sorted.length === 0 ? (
          <div
            className="px-4 py-8 text-center text-sm text-muted-foreground"
            data-ocid="notification.empty_state"
          >
            No notifications
          </div>
        ) : (
          sorted.map((notification, idx) => {
            const tab = getEventTab(notification.eventType);
            const label = getEventLabel(
              notification.eventType,
              notification.message,
            );
            const dotClass = getEventDot(notification.eventType);
            const unreadClass = !notification.isRead
              ? "notification-unread"
              : "";

            return (
              <button
                key={String(notification.id)}
                type="button"
                onClick={() => onNavigate(tab)}
                data-ocid={`notification.item.${idx + 1}`}
                className={[
                  "w-full text-left px-4 py-3 border-b border-border last:border-b-0",
                  "hover:bg-secondary transition-colors duration-150 focus-visible:outline-none focus-visible:bg-secondary",
                  unreadClass,
                ].join(" ")}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-1.5 flex-shrink-0 w-2 h-2 rounded-full ${dotClass}`}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs font-semibold text-foreground font-display truncate">
                        {label}
                      </span>
                      <span className="text-[10px] text-muted-foreground flex-shrink-0 font-mono">
                        {formatRelativeTime(notification.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 break-words">
                      {notification.message}
                    </p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
