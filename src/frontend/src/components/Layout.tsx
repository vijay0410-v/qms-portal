import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { LogOut, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { useGetMyNotifications, useMarkAllRead } from "../hooks/useBackend";
import type { NavTab, NavTabDef } from "../types";
import { NotificationBell } from "./NotificationBell";

// ──────────────────────────────────────────────────────────────
// Layout
// ──────────────────────────────────────────────────────────────

interface LayoutProps {
  children: ReactNode;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  availableTabs: NavTabDef[];
  unreadCount: number;
  onNotificationBellClick: () => void;
}

export function Layout({
  children,
  activeTab,
  onTabChange,
  availableTabs,
  unreadCount,
  onNotificationBellClick,
}: LayoutProps) {
  const { logout, principalId } = useAuth();
  const { data: notifications = [], refetch: refetchNotifications } =
    useGetMyNotifications();
  const markAllRead = useMarkAllRead();

  const handleMarkAllRead = () => {
    markAllRead.mutate();
    onNotificationBellClick();
  };

  const shortPrincipal = principalId
    ? `${principalId.slice(0, 5)}…${principalId.slice(-4)}`
    : "User";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="flex items-center justify-between h-14 px-6">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-display font-semibold text-foreground text-lg tracking-tight">
              QMS Portal
            </span>
          </div>

          {/* Right side controls */}
          <div className="flex items-center gap-2">
            <NotificationBell
              notifications={notifications}
              unreadCount={unreadCount}
              onNotificationClick={onTabChange}
              refetchNotifications={refetchNotifications}
              onMarkAllRead={handleMarkAllRead}
            />

            {/* User info: principal ID */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-lg bg-muted/50 border border-border">
              <span className="text-xs font-medium text-foreground font-mono leading-none">
                {shortPrincipal}
              </span>
            </div>

            <Separator orientation="vertical" className="h-5 hidden sm:block" />

            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="gap-1.5 text-muted-foreground hover:text-foreground"
              data-ocid="layout.logout_button"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-end px-6 gap-0 border-t border-border bg-card overflow-x-auto">
          {availableTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              data-ocid={`layout.tab.${tab.id}`}
              className={[
                "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors duration-150 whitespace-nowrap",
                activeTab === tab.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-background">{children}</main>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border py-3 px-6">
        <p className="text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
