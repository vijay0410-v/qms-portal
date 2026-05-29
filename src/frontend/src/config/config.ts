import type { NavTabDef } from "../types";

/** Application name shown in the UI */
export const APP_NAME = "QMS Portal" as const;

/** All navigation tabs available to every authenticated user */
export const TABS: NavTabDef[] = [
  { id: "deviations", label: "Deviations" },
  { id: "investigations", label: "Investigation" },
  { id: "capa", label: "CAPA" },
  { id: "reports", label: "Reports" },
  { id: "audit", label: "Audit" },
  { id: "escalation", label: "Escalation Rules" },
  { id: "ideas", label: "Feature Ideas" },
];

/** Deviation severity options for form selects */
export const DEPARTMENTS = [
  { value: "QA", label: "QA" },
  { value: "Production", label: "Production" },
  { value: "R&D", label: "R&D" },
  { value: "Logistics", label: "Logistics" },
  { value: "HR", label: "HR" },
] as const;

/** Default tab shown after login */
export const DEFAULT_TAB = "deviations" as const;
