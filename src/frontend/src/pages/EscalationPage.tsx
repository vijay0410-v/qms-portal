import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { DeviationSeverity } from "../backend.d";
import { SelectField } from "../components/FormField";
import { SeverityBadge } from "../components/StatusBadge";
import {
  useCreateEscalationRule,
  useDeleteEscalationRule,
  useListEscalationRules,
  useRunEscalationCheck,
} from "../hooks/useBackend";
import type { EscalationRule } from "../types";

const SEVERITY_OPTIONS = [
  { value: DeviationSeverity.low, label: "Low → Medium" },
  { value: DeviationSeverity.medium, label: "Medium → Immediate" },
];

function truncatePrincipal(principal: string): string {
  if (principal.length <= 14) return principal;
  return `${principal.slice(0, 6)}…${principal.slice(-6)}`;
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── Rule Row ─────────────────────────────────────────────────

interface RuleRowProps {
  rule: EscalationRule;
  index: number;
  onDelete: (id: bigint) => void;
  isDeleting: boolean;
}

function RuleRow({ rule, index, onDelete, isDeleting }: RuleRowProps) {
  const [confirming, setConfirming] = useState(false);

  const handleDelete = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    onDelete(rule.id);
    setConfirming(false);
  };

  return (
    <tr
      data-ocid={`escalation.rule.item.${index}`}
      className="border-b border-border last:border-0"
    >
      <td className="py-3 px-4">
        <SeverityBadge severity={rule.fromSeverity} />
      </td>
      <td className="py-3 px-4 text-sm text-foreground font-mono">
        {rule.thresholdDays.toString()} days
      </td>
      <td className="py-3 px-4">
        <span
          className={
            rule.enabled
              ? "inline-flex items-center gap-1.5 text-xs font-medium text-accent-foreground border border-accent/30 px-2 py-0.5 rounded"
              : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground border border-border px-2 py-0.5 rounded"
          }
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${rule.enabled ? "bg-accent" : "bg-muted-foreground"}`}
          />
          {rule.enabled ? "Enabled" : "Disabled"}
        </span>
      </td>
      <td className="py-3 px-4 text-sm text-muted-foreground font-mono">
        {truncatePrincipal(rule.createdBy.toString())}
      </td>
      <td className="py-3 px-4 text-sm text-muted-foreground">
        {formatTimestamp(rule.createdAt)}
      </td>
      <td className="py-3 px-4">
        {confirming ? (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
              data-ocid={`escalation.rule.confirm_button.${index}`}
            >
              {isDeleting ? "Deleting…" : "Confirm"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setConfirming(false)}
              data-ocid={`escalation.rule.cancel_button.${index}`}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={handleDelete}
            data-ocid={`escalation.rule.delete_button.${index}`}
            className="text-destructive border-destructive/30 hover:bg-destructive/10"
          >
            Delete
          </Button>
        )}
      </td>
    </tr>
  );
}

// ─── Create Rule Form ─────────────────────────────────────────

interface CreateRuleFormProps {
  onCreated: () => void;
}

function CreateRuleForm({ onCreated }: CreateRuleFormProps) {
  const [fromSeverity, setFromSeverity] = useState<string>("");
  const [thresholdDays, setThresholdDays] = useState<string>("");
  const [errors, setErrors] = useState<{ severity?: string; days?: string }>(
    {},
  );

  const createMutation = useCreateEscalationRule();

  const validate = () => {
    const e: { severity?: string; days?: string } = {};
    if (!fromSeverity) e.severity = "Please select a severity level.";
    const days = Number.parseInt(thresholdDays, 10);
    if (!thresholdDays || Number.isNaN(days) || days < 1)
      e.days = "Threshold must be at least 1 day.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const days = Number.parseInt(thresholdDays, 10);
    try {
      await createMutation.mutateAsync({
        fromSeverity: fromSeverity as DeviationSeverity,
        thresholdDays: BigInt(days),
      });
      toast.success("Escalation rule created.");
      setFromSeverity("");
      setThresholdDays("");
      setErrors({});
      onCreated();
    } catch {
      toast.error("Failed to create escalation rule.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      data-ocid="escalation.create_form"
      className="border border-border p-5 space-y-4"
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Add New Rule
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SelectField
          id="fromSeverity"
          label="From Severity"
          value={fromSeverity}
          onChange={setFromSeverity}
          options={SEVERITY_OPTIONS}
          placeholder="Select severity…"
          required
          error={errors.severity}
          data-ocid="escalation.from_severity.select"
        />

        <div className="space-y-1.5">
          <Label
            htmlFor="thresholdDays"
            className="text-sm font-medium text-foreground"
          >
            Threshold (days) <span className="text-destructive ml-0.5">*</span>
          </Label>
          <Input
            id="thresholdDays"
            type="number"
            min={1}
            value={thresholdDays}
            onChange={(e) => setThresholdDays(e.target.value)}
            placeholder="e.g. 7"
            data-ocid="escalation.threshold_days.input"
            className="bg-background"
          />
          {errors.days && (
            <p
              className="text-xs text-destructive"
              data-ocid="escalation.days.field_error"
            >
              {errors.days}
            </p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        disabled={createMutation.isPending}
        data-ocid="escalation.create.submit_button"
      >
        {createMutation.isPending ? "Creating…" : "Add Rule"}
      </Button>
    </form>
  );
}

// ─── EscalationPage ───────────────────────────────────────────

export default function EscalationPage() {
  const { data: rules = [], isLoading, refetch } = useListEscalationRules();
  const deleteMutation = useDeleteEscalationRule();
  const runCheckMutation = useRunEscalationCheck();

  const handleDelete = async (id: bigint) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Rule deleted.");
    } catch {
      toast.error("Failed to delete rule.");
    }
  };

  const handleRunCheck = async () => {
    try {
      const count = await runCheckMutation.mutateAsync();
      const n = Number(count);
      toast.success(
        n === 0
          ? "No deviations needed escalation."
          : `${n} deviation${n !== 1 ? "s" : ""} escalated.`,
      );
    } catch {
      toast.error("Escalation check failed.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin notice */}
      <div
        data-ocid="escalation.admin_notice"
        className="flex items-center gap-2 border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm text-primary font-medium"
      >
        <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
        This page is only visible to Admins
      </div>

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Escalation Rules
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Automatically escalate unresolved deviations based on age and
            severity
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRunCheck}
          disabled={runCheckMutation.isPending}
          data-ocid="escalation.run_check.button"
          className="shrink-0"
        >
          {runCheckMutation.isPending ? "Running…" : "Run Escalation Check"}
        </Button>
      </div>

      {/* Rules table */}
      <div className="border border-border">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Active Rules
          </h2>
        </div>

        {isLoading ? (
          <div
            data-ocid="escalation.rules.loading_state"
            className="px-4 py-10 text-center text-sm text-muted-foreground"
          >
            Loading rules…
          </div>
        ) : rules.length === 0 ? (
          <div
            data-ocid="escalation.rules.empty_state"
            className="px-4 py-10 text-center space-y-1"
          >
            <p className="text-sm font-medium text-foreground">
              No escalation rules configured.
            </p>
            <p className="text-xs text-muted-foreground">
              Add a rule below to auto-escalate unresolved deviations.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" data-ocid="escalation.rules.table">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    From Severity
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Threshold
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Status
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Created By
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Created
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule: EscalationRule, i: number) => (
                  <RuleRow
                    key={rule.id.toString()}
                    rule={rule}
                    index={i + 1}
                    onDelete={handleDelete}
                    isDeleting={deleteMutation.isPending}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create rule form */}
      <CreateRuleForm onCreated={refetch} />
    </div>
  );
}
