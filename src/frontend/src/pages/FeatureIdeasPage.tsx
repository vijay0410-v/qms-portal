// FeatureIdeasPage — all 10 planned enhancements for QMS Portal

type Priority = "High" | "Medium" | "Low";
type Status = "live" | "coming-soon";

interface FeatureIdea {
  id: number;
  name: string;
  description: string;
  useCase: string;
  priority: Priority;
  status: Status;
}

const FEATURES: FeatureIdea[] = [
  {
    id: 1,
    name: "Escalation Rules",
    description:
      "Auto-escalate deviations to higher severity if unresolved past a configurable number of days.",
    useCase: "Keeps risk visible without manual intervention.",
    priority: "High",
    status: "live",
  },
  {
    id: 2,
    name: "CAPA Deadline Reminders",
    description:
      "In-app alerts when a CAPA action is approaching its deadline or has become overdue.",
    useCase: "Never miss a critical corrective action.",
    priority: "High",
    status: "live",
  },
  {
    id: 3,
    name: "User Roles & Permissions",
    description:
      "Separate views and access controls for Quality Manager, Investigator, and Read-Only Auditor.",
    useCase: "Each role sees only what's relevant to them.",
    priority: "High",
    status: "live",
  },
  {
    id: 4,
    name: "Dashboard Analytics",
    description:
      "Charts showing deviation trends by department, month, or severity over time.",
    useCase: "Turn compliance data into actionable insights.",
    priority: "Medium",
    status: "coming-soon",
  },
  {
    id: 5,
    name: "Document Version Control",
    description:
      "Track revisions when an attached file is updated on a deviation or CAPA record.",
    useCase: "Full traceability of document history.",
    priority: "Medium",
    status: "coming-soon",
  },
  {
    id: 6,
    name: "E-Signature / Approval Flow",
    description:
      "Require a Quality Manager to digitally approve closed deviations and CAPAs before they are finalised.",
    useCase: "Adds a formal sign-off gate to critical records.",
    priority: "High",
    status: "coming-soon",
  },
  {
    id: 7,
    name: "Recurring Audits Scheduler",
    description:
      "Schedule and track periodic internal audits with due dates and assignees.",
    useCase: "Never miss a scheduled compliance audit.",
    priority: "Medium",
    status: "coming-soon",
  },
  {
    id: 8,
    name: "Export to PDF / CSV",
    description:
      "Download the audit log, reports, or CAPA list as a formatted file.",
    useCase: "Share compliance data with stakeholders and regulators.",
    priority: "Medium",
    status: "coming-soon",
  },
  {
    id: 9,
    name: "Comment Threads",
    description:
      "Threaded discussions on each deviation or investigation, replacing the single comment field.",
    useCase: "Richer collaboration between team members.",
    priority: "Low",
    status: "coming-soon",
  },
  {
    id: 10,
    name: "SLA Tracking",
    description:
      "Set response-time targets per severity level and automatically flag breaches.",
    useCase: "Measure compliance against internal service commitments.",
    priority: "Medium",
    status: "coming-soon",
  },
];

// ── Priority badge ─────────────────────────────────────────────────────
const PRIORITY_CLASS: Record<Priority, string> = {
  High: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20",
  Medium:
    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-secondary text-secondary-foreground border border-border",
  Low: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-accent/15 text-accent-foreground border border-accent/20",
};

const PRIORITY_DOT: Record<Priority, string> = {
  High: "w-1.5 h-1.5 rounded-full bg-destructive shrink-0",
  Medium: "w-1.5 h-1.5 rounded-full bg-muted-foreground shrink-0",
  Low: "w-1.5 h-1.5 rounded-full bg-accent shrink-0",
};

function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={PRIORITY_CLASS[priority]}>
      <span className={PRIORITY_DOT[priority]} />
      {priority}
    </span>
  );
}

// ── Status badge ───────────────────────────────────────────────────────
function StatusBadge({ status }: { status: Status }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold bg-accent/20 text-accent-foreground border border-accent/40">
        <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
        Live
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-muted text-muted-foreground border border-border">
      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 shrink-0" />
      Coming Soon
    </span>
  );
}

// ── Feature card ───────────────────────────────────────────────────────
function FeatureCard({
  feature,
  index,
}: { feature: FeatureIdea; index: number }) {
  return (
    <div
      data-ocid={`feature.item.${index + 1}`}
      className="flex flex-col gap-3 p-5 border border-border bg-card rounded"
    >
      {/* number + status row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono text-muted-foreground tabular-nums">
          #{String(feature.id).padStart(2, "0")}
        </span>
        <StatusBadge status={feature.status} />
      </div>

      {/* title */}
      <h3 className="font-display font-bold text-base text-foreground leading-snug">
        {feature.name}
      </h3>

      {/* description */}
      <p className="text-sm text-foreground leading-relaxed">
        {feature.description}
      </p>

      {/* use-case hint */}
      <p className="text-xs text-muted-foreground italic border-t border-border pt-3 mt-auto">
        {feature.useCase}
      </p>

      {/* priority */}
      <div className="pt-1">
        <PriorityBadge priority={feature.priority} />
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────
export default function FeatureIdeasPage() {
  const liveCount = FEATURES.filter((f) => f.status === "live").length;
  const comingCount = FEATURES.filter((f) => f.status === "coming-soon").length;

  return (
    <div data-ocid="feature_ideas.page" className="p-6 space-y-6">
      {/* header */}
      <div className="border-b border-border pb-4">
        <h1 className="font-display font-bold text-2xl text-foreground">
          Feature Ideas
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Planned enhancements for the QMS Portal
        </p>

        {/* summary stats */}
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1.5 text-xs text-accent-foreground">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span>
              <span className="font-semibold">{liveCount}</span> live
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-muted-foreground/50" />
            <span>
              <span className="font-semibold">{comingCount}</span> coming soon
            </span>
          </div>
        </div>
      </div>

      {/* grid */}
      <div
        data-ocid="feature_ideas.list"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {FEATURES.map((feature, i) => (
          <FeatureCard key={feature.id} feature={feature} index={i} />
        ))}
      </div>
    </div>
  );
}
