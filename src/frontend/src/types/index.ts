import type {
  AuditAction,
  AuditRecordType,
  CapaStatus,
  DeviationSeverity,
  DeviationStatus,
  NotificationEventType,
} from "../backend.d";

export type {
  AuditAction,
  AuditRecordType,
  CapaStatus,
  DeviationSeverity,
  DeviationStatus,
  NotificationEventType,
};

/** Alias for DeviationSeverity — kept for backward compatibility */
export type Severity = DeviationSeverity;

export type RecordId = bigint;
export type Timestamp = bigint;

// ──────────────────────────────────────────────────────────────
// COMMENTS
// ──────────────────────────────────────────────────────────────

export type { Comment } from "../backend.d";

// ──────────────────────────────────────────────────────────────
// DEVIATION
// ──────────────────────────────────────────────────────────────

export type {
  Deviation,
  CreateDeviationArgs,
  UpdateDeviationStatusArgs,
} from "../backend.d";

// ──────────────────────────────────────────────────────────────
// INVESTIGATION
// ──────────────────────────────────────────────────────────────

export type { Investigation, CreateInvestigationArgs } from "../backend.d";

// ──────────────────────────────────────────────────────────────
// CAPA
// ──────────────────────────────────────────────────────────────

export type { Capa, CreateCapaArgs, UpdateCapaStatusArgs } from "../backend.d";

// ──────────────────────────────────────────────────────────────
// AUDIT
// ──────────────────────────────────────────────────────────────

export type { AuditEntry, AuditFieldChange } from "../backend.d";

// ──────────────────────────────────────────────────────────────
// USER APPROVAL
// ──────────────────────────────────────────────────────────────

export type {
  ESignature,
  CapaESignature,
} from "../backend.d";

// ──────────────────────────────────────────────────────────────
// REPORT
// ──────────────────────────────────────────────────────────────

export type { ReportSummary } from "../backend.d";

/** One data point in the monthly severity trend chart */
export interface DeviationTrendPoint {
  month: string;
  low: number;
  medium: number;
  immediate: number;
}

/** One data point in the monthly department trend chart */
export interface DepartmentTrendPoint {
  month: string;
  department: string;
  count: number;
}

/** A row in the full deviation export (string-serialised for display/export) */
export interface DeviationReportRow {
  id: string;
  severity: string;
  department: string;
  status: string;
  createdBy: string;
  createdAt: string;
}

// ──────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ──────────────────────────────────────────────────────────────

export type { Notification } from "../backend.d";

// ──────────────────────────────────────────────────────────────
// ESCALATION
// ──────────────────────────────────────────────────────────────

export type { EscalationRule, CreateEscalationRuleArgs } from "../backend.d";

// ──────────────────────────────────────────────────────────────
// NAVIGATION
// ──────────────────────────────────────────────────────────────

export type NavTab =
  | "deviations"
  | "investigations"
  | "capa"
  | "reports"
  | "audit"
  | "escalation"
  | "ideas";

export interface NavTabDef {
  id: NavTab;
  label: string;
}

/** All tabs available to every logged-in user */
export const ALL_TABS: NavTabDef[] = [
  { id: "deviations", label: "Deviations" },
  { id: "investigations", label: "Investigation" },
  { id: "capa", label: "CAPA" },
  { id: "reports", label: "Reports" },
  { id: "audit", label: "Audit" },
  { id: "escalation", label: "Escalation Rules" },
  { id: "ideas", label: "Feature Ideas" },
];
