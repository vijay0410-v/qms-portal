import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  Paperclip,
  PenLine,
  Plus,
  Search,
  ShieldX,
  X,
} from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  DeviationSeverity,
  DeviationStatus as DeviationStatusEnum,
} from "../backend.d";
import { FileUpload, type UploadedFile } from "../components/FileUpload";
import {
  DateField,
  FieldWrapper,
  SelectField,
  TextField,
  TextareaField,
} from "../components/FormField";
import {
  DeviationStatusBadge,
  SeverityBadge,
  SlaStatusBadge,
} from "../components/StatusBadge";
import {
  useAddCommentToDeviation,
  useCreateDeviation,
  useGetDeviation,
  useListDeviations,
  useRevokeDeviationESignature,
  useSetSlaDeadline,
  useSignDeviation,
  useUpdateDeviationStatus,
} from "../hooks/useBackend";
import type { CapaESignature, Comment, Deviation, RecordId } from "../types";

// ─── E-Signature Section (Deviations) ───────────────────────

function formatShortPrincipal(p: { toString(): string }): string {
  const s = p.toString();
  if (s.length <= 16) return s;
  return `${s.slice(0, 8)}\u2026${s.slice(-6)}`;
}

function formatTimestampFull(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleString();
}

interface DevESignatureSectionProps {
  deviationId: RecordId;
  sig: CapaESignature | undefined;
  canSign: boolean;
  isAdmin: boolean;
}

function DevESignatureSection({
  deviationId,
  sig,
  canSign,
  isAdmin,
}: DevESignatureSectionProps) {
  const [signOpen, setSignOpen] = useState(false);
  const [signNote, setSignNote] = useState("");
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [revokeReason, setRevokeReason] = useState("");

  const signDev = useSignDeviation();
  const revokeDev = useRevokeDeviationESignature();

  const isRevoked = !!sig?.revokedAt;

  const handleSign = () => {
    signDev.mutate(
      { id: deviationId, note: signNote.trim() || null },
      {
        onSuccess: (res) => {
          if (res.__kind__ === "err") {
            toast.error(`Failed to sign: ${res.err}`);
            return;
          }
          toast.success("Deviation signed and approved.");
          setSignOpen(false);
          setSignNote("");
        },
        onError: () => toast.error("Failed to sign deviation."),
      },
    );
  };

  const handleRevoke = () => {
    revokeDev.mutate(
      { id: deviationId, reason: revokeReason.trim() || null },
      {
        onSuccess: (res) => {
          if (res.__kind__ === "err") {
            toast.error(`Failed to revoke: ${res.err}`);
            return;
          }
          toast.success("Signature revoked.");
          setRevokeOpen(false);
          setRevokeReason("");
        },
        onError: () => toast.error("Failed to revoke signature."),
      },
    );
  };

  return (
    <div
      className="border border-border rounded bg-card"
      data-ocid="deviations.detail.esignature.section"
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <PenLine className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">E-Signature</span>
      </div>
      <div className="px-4 py-3">
        {!sig ? (
          <div className="flex items-center gap-3">
            {canSign ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSignOpen(true)}
                data-ocid="deviations.detail.esignature.sign_button"
              >
                <PenLine className="w-3.5 h-3.5 mr-1.5" />
                Sign &amp; Approve
              </Button>
            ) : (
              <p
                className="text-sm text-muted-foreground italic"
                data-ocid="deviations.detail.esignature.awaiting"
              >
                Awaiting sign-off.
              </p>
            )}
          </div>
        ) : isRevoked ? (
          <div className="e-signature-panel">
            <div className="flex items-start gap-2">
              <ShieldX className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="e-signature-signer text-destructive">
                  Revoked by Admin on{" "}
                  {sig.revokedAt
                    ? formatTimestampFull(sig.revokedAt)
                    : "\u2014"}
                </p>
                {sig.revokeReason && (
                  <p className="e-signature-timestamp">
                    Reason: {sig.revokeReason}
                  </p>
                )}
                {sig.note && (
                  <p className="e-signature-note text-muted-foreground line-through">
                    Original note: {sig.note}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            className="e-signature-panel"
            data-ocid="deviations.detail.esignature.panel"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p
                    className="e-signature-signer"
                    data-ocid="deviations.detail.esignature.signer"
                  >
                    Signed by {formatShortPrincipal(sig.signerPrincipal)}
                  </p>
                  <p
                    className="e-signature-timestamp"
                    data-ocid="deviations.detail.esignature.timestamp"
                  >
                    {formatTimestampFull(sig.signedAt)}
                  </p>
                  {sig.note && (
                    <p
                      className="e-signature-note"
                      data-ocid="deviations.detail.esignature.note"
                    >
                      &ldquo;{sig.note}&rdquo;
                    </p>
                  )}
                </div>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  className="e-signature-revoke shrink-0"
                  onClick={() => setRevokeOpen(true)}
                  data-ocid="deviations.detail.esignature.revoke_button"
                >
                  Revoke Signature
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sign modal */}
      {signOpen && (
        <dialog
          className="approval-modal-overlay"
          open
          data-ocid="deviations.detail.esignature.sign_dialog"
        >
          <div className="approval-modal-content">
            <h3 className="text-base font-semibold text-foreground mb-1">
              Sign &amp; Approve Deviation
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              You are signing off on this deviation. This action creates a
              tamper-evident record.
            </p>
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="dev-sign-note"
                  className="block text-xs font-medium text-muted-foreground mb-1"
                >
                  Note (optional)
                </label>
                <textarea
                  id="dev-sign-note"
                  value={signNote}
                  onChange={(e) => setSignNote(e.target.value)}
                  placeholder="Add a note to your signature\u2026"
                  rows={3}
                  className="w-full rounded border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  data-ocid="deviations.detail.esignature.sign_note.textarea"
                />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Button
                  type="button"
                  onClick={handleSign}
                  disabled={signDev.isPending}
                  data-ocid="deviations.detail.esignature.sign_confirm_button"
                >
                  {signDev.isPending ? "Signing\u2026" : "Confirm Signature"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSignOpen(false);
                    setSignNote("");
                  }}
                  data-ocid="deviations.detail.esignature.sign_cancel_button"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </dialog>
      )}

      {/* Revoke modal */}
      {revokeOpen && (
        <dialog
          className="approval-modal-overlay"
          open
          data-ocid="deviations.detail.esignature.revoke_dialog"
        >
          <div className="approval-modal-content">
            <h3 className="text-base font-semibold text-foreground mb-1">
              Revoke E-Signature
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              This will mark the signature as revoked. The original record will
              be preserved.
            </p>
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="dev-revoke-reason"
                  className="block text-xs font-medium text-muted-foreground mb-1"
                >
                  Reason (optional)
                </label>
                <textarea
                  id="dev-revoke-reason"
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="Explain why the signature is being revoked\u2026"
                  rows={3}
                  className="w-full rounded border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  data-ocid="deviations.detail.esignature.revoke_reason.textarea"
                />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleRevoke}
                  disabled={revokeDev.isPending}
                  data-ocid="deviations.detail.esignature.revoke_confirm_button"
                >
                  {revokeDev.isPending ? "Revoking\u2026" : "Revoke Signature"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRevokeOpen(false);
                    setRevokeReason("");
                  }}
                  data-ocid="deviations.detail.esignature.revoke_cancel_button"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

// ─── Comment Thread ───────────────────────────────────────────

interface CommentThreadProps {
  comments: Comment[];
  deviationId: RecordId;
}

function CommentThread({ comments, deviationId }: CommentThreadProps) {
  const [text, setText] = useState("");
  const { mutateAsync: addComment, isPending } = useAddCommentToDeviation();

  const sorted = [...comments].sort((a, b) =>
    a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
  );

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    try {
      await addComment({ deviationId, text: trimmed });
      setText("");
      toast.success("Comment added.");
    } catch {
      toast.error("Failed to add comment. Please try again.");
    }
  };

  return (
    <div
      className="border border-border rounded bg-card"
      data-ocid="deviations.detail.comments.section"
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <MessageSquare className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">Comments</span>
        {comments.length > 0 && (
          <span className="text-xs text-muted-foreground ml-auto">
            {comments.length}
          </span>
        )}
      </div>

      {sorted.length === 0 ? (
        <div
          className="px-4 py-6 text-center text-sm text-muted-foreground"
          data-ocid="deviations.detail.comments.empty_state"
        >
          No comments yet.
        </div>
      ) : (
        <div
          className="divide-y divide-border overflow-y-auto"
          style={{ maxHeight: "320px" }}
          data-ocid="deviations.detail.comments.list"
        >
          {sorted.map((c, idx) => (
            <div
              key={String(c.id)}
              className="px-4 py-3 space-y-1"
              data-ocid={`deviations.detail.comments.item.${idx + 1}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">
                  {c.createdBy.toString()}
                </span>
                <span className="text-xs text-muted-foreground ml-auto whitespace-nowrap">
                  {new Date(Number(c.createdAt / 1_000_000n))
                    .toISOString()
                    .replace("T", " ")
                    .slice(0, 19)}
                </span>
              </div>
              <p className="text-sm text-foreground whitespace-pre-wrap break-words">
                {c.text}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="px-4 py-3 border-t border-border space-y-2">
        <Textarea
          placeholder="Write a comment…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          disabled={isPending}
          className="resize-none text-sm"
          data-ocid="deviations.detail.comments.textarea"
        />
        <Button
          type="button"
          size="sm"
          onClick={handleSubmit}
          disabled={isPending || !text.trim()}
          data-ocid="deviations.detail.comments.submit_button"
        >
          {isPending ? "Posting…" : "Add Comment"}
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

type View = "list" | "create" | "detail";

const DEPARTMENTS = [
  { value: "QA", label: "QA" },
  { value: "Production", label: "Production" },
  { value: "R&D", label: "R&D" },
  { value: "Logistics", label: "Logistics" },
  { value: "HR", label: "HR" },
];

const SEVERITIES = [
  { value: DeviationSeverity.low, label: "Low" },
  { value: DeviationSeverity.medium, label: "Medium" },
  { value: DeviationSeverity.immediate, label: "Immediate" },
];

const STATUS_NEXT: Partial<Record<string, string>> = {
  [DeviationStatusEnum.draft]: DeviationStatusEnum.submitted,
  [DeviationStatusEnum.submitted]: DeviationStatusEnum.inProgress,
  [DeviationStatusEnum.inProgress]: DeviationStatusEnum.closed,
};

const STATUS_NEXT_LABEL: Partial<Record<string, string>> = {
  [DeviationStatusEnum.draft]: "Submit Deviation",
  [DeviationStatusEnum.submitted]: "Start Investigation",
  [DeviationStatusEnum.inProgress]: "Close Deviation",
};

interface DeviationsListProps {
  onSelect: (id: RecordId) => void;
  onCreate: () => void;
  canCreate: boolean;
  canModify: boolean;
}

function useUrlSearchParam(key: string): [string, (val: string) => void] {
  const [value, setValue] = useState<string>(() => {
    return new URLSearchParams(window.location.search).get(key) ?? "";
  });

  const setParam = useCallback(
    (val: string) => {
      const params = new URLSearchParams(window.location.search);
      if (val) params.set(key, val);
      else params.delete(key);
      const newSearch = params.toString();
      history.replaceState(
        null,
        "",
        newSearch ? `?${newSearch}` : window.location.pathname,
      );
      setValue(val);
    },
    [key],
  );

  return [value, setParam];
}

const SLA_FILTER_OPTIONS = [
  { value: "", label: "All SLA" },
  { value: "onTrack", label: "On Track" },
  { value: "approaching", label: "Approaching" },
  { value: "overdue", label: "Overdue" },
];

function DeviationsList({
  onSelect,
  onCreate,
  canCreate,
}: DeviationsListProps) {
  const { data: deviations, isLoading } = useListDeviations();
  const [q, setQ] = useUrlSearchParam("q");
  const [slaFilter, setSlaFilter] = useUrlSearchParam("sla");

  const filtered = (deviations ?? []).filter((dev) => {
    const term = q.trim().toLowerCase();
    const textMatch =
      !term ||
      String(dev.id).toLowerCase().includes(term) ||
      dev.title.toLowerCase().includes(term) ||
      dev.description.toLowerCase().includes(term) ||
      dev.department.toLowerCase().includes(term) ||
      dev.status.toLowerCase().includes(term);
    const slaMatch = !slaFilter || dev.slaStatus === slaFilter;
    return textMatch && slaMatch;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Deviations</h2>
        {canCreate && (
          <Button
            type="button"
            size="sm"
            onClick={onCreate}
            data-ocid="deviations.add_button"
            className="gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Deviation
          </Button>
        )}
      </div>

      {/* Search + SLA filter bar */}
      <div
        className="flex items-center gap-2 flex-wrap"
        data-ocid="deviations.search_bar"
      >
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by ID, description, department, or status…"
            className="w-full h-8 pl-8 pr-3 text-sm rounded border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors"
            data-ocid="deviations.search_input"
          />
        </div>
        <select
          value={slaFilter}
          onChange={(e) => setSlaFilter(e.target.value)}
          className="h-8 px-2 text-sm rounded border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
          data-ocid="deviations.sla_filter.select"
        >
          {SLA_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {(q || slaFilter) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setQ("");
              setSlaFilter("");
            }}
            className="h-8 px-2 text-xs text-muted-foreground gap-1"
            data-ocid="deviations.search_clear_button"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="deviations.loading_state">
          {[1, 2, 3, 4, 5].map((n) => (
            <Skeleton key={n} className="h-11 w-full rounded" />
          ))}
        </div>
      ) : !deviations || deviations.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded"
          data-ocid="deviations.empty_state"
        >
          <p className="text-sm font-medium text-foreground mb-1">
            No deviations recorded
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            {canCreate
              ? "Create a deviation to get started."
              : "No deviations available."}
          </p>
          {canCreate && (
            <Button
              type="button"
              size="sm"
              onClick={onCreate}
              data-ocid="deviations.empty_add_button"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Deviation
            </Button>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-border rounded"
          data-ocid="deviations.search_empty_state"
        >
          <Search className="w-6 h-6 text-muted-foreground mb-2" />
          <p className="text-sm font-medium text-foreground mb-1">
            No results for &ldquo;{q}&rdquo;
          </p>
          <p className="text-xs text-muted-foreground">
            Try adjusting your search terms.
          </p>
        </div>
      ) : (
        <div className="border border-border rounded overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 border-b border-border">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground w-[33%]">
                  Title
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Department
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Severity
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Status
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  SLA
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((dev, idx) => (
                <tr
                  key={String(dev.id)}
                  onClick={() => onSelect(dev.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") onSelect(dev.id);
                  }}
                  tabIndex={0}
                  className="border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                  data-ocid={`deviations.item.${idx + 1}`}
                >
                  <td className="px-4 py-3 font-medium text-foreground max-w-0">
                    <span className="block truncate">{dev.title}</span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                    {dev.department}
                  </td>
                  <td className="px-4 py-3">
                    <SeverityBadge severity={dev.severity} />
                  </td>
                  <td className="px-4 py-3">
                    <DeviationStatusBadge status={dev.status} />
                  </td>
                  <td className="px-4 py-3">
                    {dev.slaDeadline != null && dev.slaStatus ? (
                      <SlaStatusBadge slaStatus={dev.slaStatus} />
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                    {new Date(
                      Number(dev.date / 1_000_000n),
                    ).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

interface FormErrors {
  title?: string;
  description?: string;
  department?: string;
  severity?: string;
  date?: string;
}

interface CreateFormProps {
  onBack: () => void;
  onCreated: (dev: Deviation) => void;
}

function CreateDeviationForm({ onBack, onCreated }: CreateFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [department, setDepartment] = useState("");
  const [severity, setSeverity] = useState<DeviationSeverity | "">("");
  const [dateStr, setDateStr] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [attachments, setAttachments] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const { mutateAsync: createDeviation, isPending } = useCreateDeviation();

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!title.trim()) next.title = "Title is required.";
    if (!description.trim()) next.description = "Description is required.";
    if (!department) next.department = "Department is required.";
    if (!severity) next.severity = "Severity is required.";
    if (!dateStr) next.date = "Date is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const dateTs = BigInt(new Date(dateStr).getTime()) * 1_000_000n;
    try {
      const deviation = await createDeviation({
        title: title.trim(),
        description: description.trim(),
        department,
        severity: severity as DeviationSeverity,
        date: dateTs,
        attachmentFilename: attachments[0]?.filename,
      });
      toast.success("Deviation created successfully.");
      onCreated(deviation);
    } catch {
      toast.error("Failed to create deviation. Please try again.");
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-ocid="deviations.create.back_button"
          className="h-8 w-8"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-lg font-semibold text-foreground">New Deviation</h2>
      </div>
      <div className="border border-border rounded p-5 space-y-4 bg-card">
        <TextField
          id="dev-title"
          label="Title"
          value={title}
          onChange={setTitle}
          placeholder="Brief description of the deviation"
          required
          error={errors.title}
          data-ocid="deviations.create.title.input"
        />
        <TextareaField
          id="dev-description"
          label="Description"
          value={description}
          onChange={setDescription}
          placeholder="Detailed description of what occurred"
          required
          error={errors.description}
          rows={4}
          data-ocid="deviations.create.description.textarea"
        />
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            id="dev-department"
            label="Department"
            value={department}
            onChange={setDepartment}
            options={DEPARTMENTS}
            placeholder="Select department"
            required
            error={errors.department}
            data-ocid="deviations.create.department.select"
          />
          <SelectField
            id="dev-severity"
            label="Severity"
            value={severity}
            onChange={(v) => setSeverity(v as DeviationSeverity)}
            options={SEVERITIES}
            placeholder="Select severity"
            required
            error={errors.severity}
            data-ocid="deviations.create.severity.select"
          />
        </div>
        <DateField
          id="dev-date"
          label="Date"
          value={dateStr}
          onChange={setDateStr}
          required
          error={errors.date}
          data-ocid="deviations.create.date.input"
        />
        <FieldWrapper label="Attachments">
          <FileUpload
            value={attachments}
            onChange={setAttachments}
            accept="*/*"
            maxFiles={5}
          />
        </FieldWrapper>
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          data-ocid="deviations.create.submit_button"
        >
          {isPending ? "Saving…" : "Save Deviation"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isPending}
          data-ocid="deviations.create.cancel_button"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

interface DetailViewProps {
  id: RecordId;
  onBack: () => void;
  canAdvanceStatus: boolean;
  canClose: boolean;
}

function DeviationDetail({
  id,
  onBack,
  canAdvanceStatus,
  canClose,
}: DetailViewProps) {
  const { data: deviation, isLoading } = useGetDeviation(id);
  const isAdmin = true;
  const { mutateAsync: updateStatus, isPending } = useUpdateDeviationStatus();
  const { mutateAsync: setSlaDeadline, isPending: isSlaUpdating } =
    useSetSlaDeadline();
  const [slaDateStr, setSlaDateStr] = useState("");
  const [slaEditMode, setSlaEditMode] = useState(false);

  const handleAdvanceStatus = async (dev: Deviation) => {
    const nextVal = STATUS_NEXT[dev.status];
    if (!nextVal) return;
    if (nextVal === DeviationStatusEnum.closed && !canClose) return;
    try {
      await updateStatus({
        id: dev.id,
        status: nextVal as Deviation["status"],
      });
      toast.success("Status updated.");
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleSetSla = async (devId: RecordId) => {
    if (!slaDateStr) return;
    const ts = BigInt(new Date(slaDateStr).getTime()) * 1_000_000n;
    try {
      const result = await setSlaDeadline({ id: devId, deadline: ts });
      if (result.__kind__ === "err") {
        toast.error(`Failed to set SLA: ${result.err}`);
      } else {
        toast.success("SLA deadline set.");
        setSlaEditMode(false);
        setSlaDateStr("");
      }
    } catch {
      toast.error("Failed to set SLA deadline.");
    }
  };

  if (isLoading) {
    return (
      <div
        className="space-y-4 max-w-2xl"
        data-ocid="deviations.detail.loading_state"
      >
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded" />
      </div>
    );
  }

  if (!deviation) {
    return (
      <div className="max-w-2xl" data-ocid="deviations.detail.error_state">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="gap-1.5 mb-4"
          data-ocid="deviations.detail.back_button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <p className="text-sm text-muted-foreground">Deviation not found.</p>
      </div>
    );
  }

  const nextStatus = STATUS_NEXT[deviation.status];
  const nextLabel = STATUS_NEXT_LABEL[deviation.status];
  const isClosingStep = nextStatus === DeviationStatusEnum.closed;
  const canDoThisStep = canAdvanceStatus && (!isClosingStep || canClose);

  // SLA helpers
  const hasDeadline =
    deviation.slaDeadline != null && deviation.slaDeadline > 0n;
  const deadlineDate = hasDeadline
    ? new Date(Number(deviation.slaDeadline! / 1_000_000n))
    : null;
  const daysRemaining = deadlineDate
    ? Math.ceil((deadlineDate.getTime() - Date.now()) / 86_400_000)
    : null;

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-ocid="deviations.detail.back_button"
          className="h-8 w-8 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-lg font-semibold text-foreground flex-1 truncate">
          {deviation.title}
        </h2>
        <DeviationStatusBadge status={deviation.status} />
      </div>

      <div className="border border-border rounded bg-card divide-y divide-border">
        <div className="grid grid-cols-3 divide-x divide-border">
          <div className="px-4 py-3 space-y-1">
            <p className="text-xs text-muted-foreground">Severity</p>
            <SeverityBadge severity={deviation.severity} />
          </div>
          <div className="px-4 py-3 space-y-1">
            <p className="text-xs text-muted-foreground">Department</p>
            <p className="text-sm font-medium text-foreground">
              {deviation.department}
            </p>
          </div>
          <div className="px-4 py-3 space-y-1">
            <p className="text-xs text-muted-foreground">Date</p>
            <p className="text-sm font-medium text-foreground">
              {new Date(
                Number(deviation.date / 1_000_000n),
              ).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="px-4 py-3 space-y-1">
          <p className="text-xs text-muted-foreground">Description</p>
          <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
            {deviation.description}
          </p>
        </div>
        <div className="px-4 py-3 grid grid-cols-2 gap-2">
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Created By</p>
            <p className="text-sm text-foreground font-mono truncate">
              {deviation.createdBy.toString()}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Created At</p>
            <p className="text-sm text-foreground">
              {new Date(
                Number(deviation.createdAt / 1_000_000n),
              ).toLocaleDateString()}
            </p>
          </div>
        </div>
        {deviation.attachmentFilename && (
          <div className="px-4 py-3 space-y-1.5">
            <p className="text-xs text-muted-foreground">Attachments</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-1.5 text-sm">
                <Paperclip className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="text-primary underline-offset-2 hover:underline cursor-pointer">
                  {deviation.attachmentFilename}
                </span>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* SLA Section */}
      <div
        className="border border-border rounded bg-card"
        data-ocid="deviations.detail.sla.section"
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <CalendarClock className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            SLA Deadline
          </span>
          {hasDeadline && deviation.slaStatus && (
            <span className="ml-auto">
              <SlaStatusBadge slaStatus={deviation.slaStatus} />
            </span>
          )}
        </div>
        <div className="px-4 py-3" data-ocid="deviations.detail.sla.panel">
          {!hasDeadline ? (
            <>
              {isAdmin ? (
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="date"
                    value={slaDateStr}
                    onChange={(e) => setSlaDateStr(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="h-8 px-2 text-sm rounded border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                    data-ocid="deviations.detail.sla.date_input"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleSetSla(deviation.id)}
                    disabled={!slaDateStr || isSlaUpdating}
                    data-ocid="deviations.detail.sla.set_button"
                  >
                    {isSlaUpdating ? "Saving…" : "Set Deadline"}
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No SLA deadline set.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="flex items-start gap-6 flex-wrap">
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground">Deadline</p>
                  <p className="text-sm font-medium text-foreground">
                    {deadlineDate!.toLocaleDateString()}
                  </p>
                </div>
                {daysRemaining !== null && (
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground">
                      Days Remaining
                    </p>
                    <p
                      className={`text-sm font-medium ${
                        daysRemaining < 0
                          ? "text-destructive"
                          : daysRemaining <= 1
                            ? "text-warning"
                            : "text-foreground"
                      }`}
                    >
                      {daysRemaining < 0
                        ? `${Math.abs(daysRemaining)}d overdue`
                        : daysRemaining === 0
                          ? "Due today"
                          : `${daysRemaining}d`}
                    </p>
                  </div>
                )}
              </div>
              {isAdmin && (
                <div className="mt-3">
                  {slaEditMode ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <input
                        type="date"
                        value={slaDateStr}
                        onChange={(e) => setSlaDateStr(e.target.value)}
                        className="h-8 px-2 text-sm rounded border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                        data-ocid="deviations.detail.sla.edit_input"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleSetSla(deviation.id)}
                        disabled={!slaDateStr || isSlaUpdating}
                        data-ocid="deviations.detail.sla.save_button"
                      >
                        {isSlaUpdating ? "Saving…" : "Update"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSlaEditMode(false);
                          setSlaDateStr("");
                        }}
                        data-ocid="deviations.detail.sla.cancel_button"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSlaEditMode(true);
                        setSlaDateStr(
                          deadlineDate!.toISOString().split("T")[0],
                        );
                      }}
                      data-ocid="deviations.detail.sla.edit_button"
                    >
                      Change Deadline
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {canDoThisStep && nextStatus && nextLabel && (
        <div>
          <Button
            type="button"
            size="sm"
            onClick={() => handleAdvanceStatus(deviation)}
            disabled={isPending}
            data-ocid="deviations.detail.advance_status_button"
          >
            {isPending ? "Updating…" : nextLabel}
          </Button>
        </div>
      )}

      <DevESignatureSection
        deviationId={deviation.id}
        sig={deviation.eSignature}
        canSign={canClose}
        isAdmin={!!isAdmin}
      />

      <CommentThread comments={deviation.comments} deviationId={deviation.id} />
    </div>
  );
}

export default function DeviationsPage() {
  const [view, setView] = useState<View>("list");
  const [selectedId, setSelectedId] = useState<RecordId | null>(null);

  // Every logged-in user has full access
  const canCreate = true;
  const canModify = true;
  const canClose = true;
  const canAdvanceStatus = true;

  const handleSelect = (id: RecordId) => {
    setSelectedId(id);
    setView("detail");
  };

  const handleCreated = (dev: Deviation) => {
    setSelectedId(dev.id);
    setView("detail");
  };

  return (
    <div className="p-6" data-ocid="deviations.page">
      {view === "list" && (
        <DeviationsList
          onSelect={handleSelect}
          onCreate={() => setView("create")}
          canCreate={canCreate}
          canModify={canModify}
        />
      )}
      {view === "create" && (
        <CreateDeviationForm
          onBack={() => setView("list")}
          onCreated={handleCreated}
        />
      )}
      {view === "detail" && selectedId !== null && (
        <DeviationDetail
          id={selectedId}
          onBack={() => setView("list")}
          canAdvanceStatus={canAdvanceStatus}
          canClose={canClose}
        />
      )}
    </div>
  );
}
