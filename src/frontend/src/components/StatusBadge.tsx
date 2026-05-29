import {
  CapaStatus as CapaStatusEnum,
  DeviationStatus as DeviationStatusEnum,
} from "../backend.d";
import type { CapaStatus, DeviationSeverity, DeviationStatus } from "../types";

export type Severity = DeviationSeverity;

interface SeverityBadgeProps {
  severity: DeviationSeverity;
}

const SEVERITY_CONFIG: Record<
  string,
  { label: string; className: string; dotClass: string }
> = {
  low: {
    label: "Low",
    className:
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-accent/15 text-accent-foreground border border-accent/20",
    dotClass: "w-1.5 h-1.5 rounded-full bg-accent shrink-0",
  },
  medium: {
    label: "Medium",
    className:
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-secondary text-secondary-foreground border border-border",
    dotClass: "w-1.5 h-1.5 rounded-full bg-muted-foreground shrink-0",
  },
  immediate: {
    label: "Immediate",
    className:
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20",
    dotClass: "w-1.5 h-1.5 rounded-full bg-destructive shrink-0",
  },
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const config = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.low;
  return (
    <span className={config.className}>
      <span className={config.dotClass} />
      {config.label}
    </span>
  );
}

// ─── Deviation Status Badge ───────────────────────────────────────────

interface DeviationStatusBadgeProps {
  status: DeviationStatus;
}

const DEVIATION_STATUS_CONFIG: Record<
  string,
  { label: string; className: string }
> = {
  [DeviationStatusEnum.draft]: {
    label: "Draft",
    className:
      "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-muted-foreground bg-muted border border-border",
  },
  [DeviationStatusEnum.submitted]: {
    label: "Submitted",
    className:
      "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-primary bg-primary/10 border border-primary/20",
  },
  [DeviationStatusEnum.inProgress]: {
    label: "In Progress",
    className:
      "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-foreground bg-muted border border-border",
  },
  [DeviationStatusEnum.closed]: {
    label: "Closed",
    className:
      "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-muted-foreground bg-muted border border-border",
  },
};

export function DeviationStatusBadge({ status }: DeviationStatusBadgeProps) {
  const config = DEVIATION_STATUS_CONFIG[status] ?? {
    label: String(status),
    className:
      "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-muted-foreground bg-muted border border-border",
  };
  return <span className={config.className}>{config.label}</span>;
}

// ─── SLA Status Badge ────────────────────────────────────────────────

export type SlaStatus = "onTrack" | "approaching" | "overdue";

interface SlaStatusBadgeProps {
  slaStatus: string;
}

const SLA_STATUS_CONFIG: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  onTrack: {
    label: "On Track",
    className: "sla-on-track",
    dot: "w-1.5 h-1.5 rounded-full bg-success shrink-0",
  },
  approaching: {
    label: "Approaching",
    className: "sla-approaching",
    dot: "w-1.5 h-1.5 rounded-full bg-warning shrink-0",
  },
  overdue: {
    label: "Overdue",
    className: "sla-overdue",
    dot: "w-1.5 h-1.5 rounded-full bg-destructive shrink-0",
  },
};

export function SlaStatusBadge({ slaStatus }: SlaStatusBadgeProps) {
  const config = SLA_STATUS_CONFIG[slaStatus];
  if (!config) return null;
  return (
    <span className={config.className}>
      <span className={config.dot} />
      {config.label}
    </span>
  );
}

// ─── CAPA Status Badge ────────────────────────────────────────────────

interface CapaStatusBadgeProps {
  status: CapaStatus;
}

const CAPA_STATUS_CONFIG: Record<string, { label: string; className: string }> =
  {
    [CapaStatusEnum.open]: {
      label: "Open",
      className:
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-primary bg-primary/10 border border-primary/20",
    },
    [CapaStatusEnum.inProgress]: {
      label: "In Progress",
      className:
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-foreground bg-muted border border-border",
    },
    [CapaStatusEnum.completed]: {
      label: "Completed",
      className:
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-accent-foreground bg-accent/20 border border-accent/30",
    },
  };

export function CapaStatusBadge({ status }: CapaStatusBadgeProps) {
  const config = CAPA_STATUS_CONFIG[status] ?? {
    label: String(status),
    className:
      "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-muted-foreground bg-muted border border-border",
  };
  return <span className={config.className}>{config.label}</span>;
}
