import { useEffect, useState } from "react";
import { Layout } from "./components/Layout";
import { useAuth } from "./hooks/useAuth";
import {
  useCheckCapaDeadlines,
  useGetUnreadCount,
  useMarkAllRead,
  useRunEscalationCheck,
} from "./hooks/useBackend";
import AuditPage from "./pages/AuditPage";
import CapaPage from "./pages/CapaPage";
import DeviationsPage from "./pages/DeviationsPage";
import EscalationPage from "./pages/EscalationPage";
import FeatureIdeasPage from "./pages/FeatureIdeasPage";
import InvestigationsPage from "./pages/InvestigationsPage";
import LoginPage from "./pages/LoginPage";
import ReportsPage from "./pages/ReportsPage";
import type { NavTab } from "./types";
import { ALL_TABS } from "./types";

function DashboardApp() {
  const { data: unreadCount = 0n } = useGetUnreadCount();
  const markAllRead = useMarkAllRead();
  const runEscalationCheck = useRunEscalationCheck();
  const checkCapaDeadlines = useCheckCapaDeadlines();

  const [activeTab, setActiveTab] = useState<NavTab>("deviations");

  const runEscalationCheckMutate = runEscalationCheck.mutate;
  const checkCapaDeadlinesMutate = checkCapaDeadlines.mutate;

  // On mount: trigger escalation check + CAPA deadline check
  useEffect(() => {
    runEscalationCheckMutate();
    checkCapaDeadlinesMutate();
  }, [runEscalationCheckMutate, checkCapaDeadlinesMutate]);

  const handleNotificationBellClick = () => {
    if (unreadCount > 0n) {
      markAllRead.mutate();
    }
  };

  const renderPage = () => {
    switch (activeTab) {
      case "deviations":
        return <DeviationsPage />;
      case "investigations":
        return <InvestigationsPage />;
      case "capa":
        return <CapaPage />;
      case "reports":
        return <ReportsPage />;
      case "audit":
        return <AuditPage />;
      case "escalation":
        return <EscalationPage />;
      case "ideas":
        return <FeatureIdeasPage />;
      default:
        return <DeviationsPage />;
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      availableTabs={ALL_TABS}
      unreadCount={Number(unreadCount)}
      onNotificationBellClick={handleNotificationBellClick}
    >
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <DashboardApp />;
}
