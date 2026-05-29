import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Lock, MessageSquare, Paperclip, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserId } from "../backend.d";
import { FileUpload, type UploadedFile } from "../components/FileUpload";
import { SelectField, TextField, TextareaField } from "../components/FormField";
import {
  useAddCommentToInvestigation,
  useCreateInvestigation,
  useGetInvestigation,
  useListDeviations,
  useListInvestigations,
} from "../hooks/useBackend";
import type { Comment, Investigation, RecordId } from "../types";

// ─── Status badge ─────────────────────────────────────────────

function investigationIsCompleted(_inv: Investigation): boolean {
  return false;
}

function InvestigationStatusBadge({ inv }: { inv: Investigation }) {
  const completed = investigationIsCompleted(inv);
  const className = completed
    ? "text-xs font-medium border-0 bg-accent/20 text-accent-foreground border border-accent/30"
    : "text-xs font-medium border-0 bg-primary/10 text-primary border border-primary/20";
  return (
    <Badge variant="outline" className={className}>
      {completed ? "Completed" : "Open"}
    </Badge>
  );
}

// ─── List view ────────────────────────────────────────────────

interface ListViewProps {
  onNew: () => void;
  onDetail: (id: RecordId) => void;
  canCreate: boolean;
}

function ListView({ onNew, onDetail, canCreate }: ListViewProps) {
  const { data: allInvestigations = [], isLoading } = useListInvestigations();

  // Show all investigations (no per-user filtering with QMS roles)
  const investigations = allInvestigations;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">
          Investigations
        </h2>
        {canCreate && (
          <Button
            type="button"
            size="sm"
            onClick={onNew}
            data-ocid="investigation.add_button"
            className="flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Investigation
          </Button>
        )}
      </div>

      <div className="rounded border border-border overflow-hidden bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="text-xs font-medium text-muted-foreground">
                Deviation ID
              </TableHead>
              <TableHead className="text-xs font-medium text-muted-foreground">
                Root Cause
              </TableHead>
              <TableHead className="text-xs font-medium text-muted-foreground">
                Assigned To
              </TableHead>
              <TableHead className="text-xs font-medium text-muted-foreground">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              (["s1", "s2", "s3", "s4"] as const).map((key) => (
                <TableRow key={key}>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-48" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                </TableRow>
              ))}

            {!isLoading && investigations.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center py-10 text-sm text-muted-foreground"
                  data-ocid="investigation.empty_state"
                >
                  No investigations yet. Create one to get started.
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              investigations.map((inv, idx) => (
                <TableRow
                  key={String(inv.id)}
                  className="cursor-pointer hover:bg-muted/30"
                  onClick={() => onDetail(inv.id)}
                  data-ocid={`investigation.item.${idx + 1}`}
                >
                  <TableCell className="text-sm font-mono text-muted-foreground">
                    {String(inv.deviationId).slice(0, 8)}…
                  </TableCell>
                  <TableCell className="text-sm text-foreground max-w-xs">
                    <span className="line-clamp-1">{inv.rootCause}</span>
                  </TableCell>
                  <TableCell className="text-sm text-foreground truncate max-w-[160px]">
                    {inv.assignedTo.toString()}
                  </TableCell>
                  <TableCell>
                    <InvestigationStatusBadge inv={inv} />
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── Create form ──────────────────────────────────────────────

interface CreateFormProps {
  onBack: () => void;
  onCreated: () => void;
}

interface FormErrors {
  deviationId?: string;
  rootCause?: string;
  assignedTo?: string;
}

function CreateForm({ onBack, onCreated }: CreateFormProps) {
  const { data: deviations = [] } = useListDeviations();
  const createInvestigation = useCreateInvestigation();

  const [deviationIdStr, setDeviationIdStr] = useState<string>("");
  const [rootCause, setRootCause] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [attachments, setAttachments] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<FormErrors>();

  const deviationOptions = deviations.map((d) => ({
    value: String(d.id),
    label: `${d.title} (${String(d.id).slice(0, 6)}…)`,
  }));

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!deviationIdStr) next.deviationId = "Please select a deviation.";
    if (!rootCause.trim()) next.rootCause = "Root cause is required.";
    if (!assignedTo.trim()) next.assignedTo = "Assigned to is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      await createInvestigation.mutateAsync({
        deviationId: BigInt(deviationIdStr) as RecordId,
        rootCause: rootCause.trim(),
        // assignedTo is typed as Principal but ICP accepts principal text at the transport layer
        assignedTo: assignedTo.trim() as unknown as UserId,
      });
      onCreated();
    } catch (err) {
      console.error("Failed to submit investigation:", err);
      toast.error("Failed to submit investigation. Please try again.");
    }
  };

  const isPending = createInvestigation.isPending;

  return (
    <div className="p-6 max-w-2xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        data-ocid="investigation.back_button"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Investigations
      </button>
      <h2 className="text-base font-semibold text-foreground">
        New Investigation
      </h2>
      <div className="space-y-4">
        <SelectField
          id="deviationId"
          label="Linked Deviation"
          value={deviationIdStr}
          onChange={setDeviationIdStr}
          options={deviationOptions}
          placeholder="Select deviation…"
          required
          error={errors?.deviationId}
          data-ocid="investigation.deviation.select"
        />
        <TextareaField
          id="rootCause"
          label="Root Cause"
          value={rootCause}
          onChange={setRootCause}
          placeholder="Describe the root cause of the deviation…"
          required
          error={errors?.rootCause}
          rows={4}
          disabled={isPending}
          data-ocid="investigation.root_cause.textarea"
        />
        <TextField
          id="assignedTo"
          label="Assigned To"
          value={assignedTo}
          onChange={setAssignedTo}
          placeholder="Person or principal responsible"
          required
          error={errors?.assignedTo}
          disabled={isPending}
          data-ocid="investigation.assigned_to.input"
        />
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">
            Attachments{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </p>
          <FileUpload
            value={attachments}
            onChange={setAttachments}
            disabled={isPending}
          />
        </div>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={isPending}
          data-ocid="investigation.submit_button"
        >
          {isPending ? "Submitting…" : "Submit Investigation"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isPending}
          data-ocid="investigation.cancel_button"
        >
          Cancel
        </Button>
      </div>
      {createInvestigation.isError && (
        <p
          className="text-sm text-destructive"
          data-ocid="investigation.error_state"
        >
          Failed to submit. Please try again.
        </p>
      )}
    </div>
  );
}

// ─── Detail view ──────────────────────────────────────────────

interface DetailViewProps {
  investigationId: RecordId;
  onBack: () => void;
  canModify: boolean;
}

function DetailView({
  investigationId,
  onBack,
  canModify: _canModify,
}: DetailViewProps) {
  const { data: investigation, isLoading } =
    useGetInvestigation(investigationId);
  const { data: deviations = [] } = useListDeviations();

  if (isLoading || !investigation) {
    return (
      <div className="p-6 max-w-2xl space-y-5">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-ocid="investigation.detail.back_button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Investigations
        </button>
        <div className="space-y-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  const linkedDeviation = deviations.find(
    (d) => d.id === investigation.deviationId,
  );
  const formattedDate = new Date(
    Number(investigation.createdAt / 1_000_000n),
  ).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="p-6 max-w-2xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        data-ocid="investigation.detail.back_button"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Investigations
      </button>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">
          Investigation Details
        </h2>
        <InvestigationStatusBadge inv={investigation} />
      </div>
      <div className="rounded border border-border bg-card divide-y divide-border">
        <DetailRow label="Linked Deviation">
          <span className="text-sm text-foreground">
            {linkedDeviation
              ? `${linkedDeviation.title} (${String(investigation.deviationId).slice(0, 8)}…)`
              : String(investigation.deviationId)}
          </span>
        </DetailRow>
        <DetailRow label="Root Cause">
          <p className="text-sm text-foreground whitespace-pre-wrap">
            {investigation.rootCause}
          </p>
        </DetailRow>
        <DetailRow label="Assigned To">
          <span className="text-sm text-foreground font-mono">
            {investigation.assignedTo.toString()}
          </span>
        </DetailRow>
        <DetailRow label="Created By">
          <span className="text-sm text-foreground font-mono">
            {investigation.createdBy.toString()}
          </span>
        </DetailRow>
        <DetailRow label="Created On">
          <span className="text-sm text-foreground">{formattedDate}</span>
        </DetailRow>
      </div>
      {investigation.attachmentFilename && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Attachments
          </p>
          <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded text-sm text-foreground">
            <Paperclip className="w-4 h-4 shrink-0 text-muted-foreground" />
            <span>{investigation.attachmentFilename}</span>
          </div>
        </div>
      )}

      <InvestigationCommentThread
        comments={investigation.comments}
        investigationId={investigation.id}
      />
    </div>
  );
}

function InvestigationCommentThread({
  comments,
  investigationId,
}: {
  comments: Comment[];
  investigationId: RecordId;
}) {
  const [text, setText] = useState("");
  const { mutateAsync: addComment, isPending } = useAddCommentToInvestigation();

  const sorted = [...comments].sort((a, b) =>
    a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
  );

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    try {
      await addComment({ investigationId, text: trimmed });
      setText("");
      toast.success("Comment added.");
    } catch {
      toast.error("Failed to add comment. Please try again.");
    }
  };

  return (
    <div
      className="border border-border rounded bg-card"
      data-ocid="investigation.detail.comments.section"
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
          data-ocid="investigation.detail.comments.empty_state"
        >
          No comments yet.
        </div>
      ) : (
        <div
          className="divide-y divide-border overflow-y-auto"
          style={{ maxHeight: "320px" }}
          data-ocid="investigation.detail.comments.list"
        >
          {sorted.map((c, idx) => (
            <div
              key={String(c.id)}
              className="px-4 py-3 space-y-1"
              data-ocid={`investigation.detail.comments.item.${idx + 1}`}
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
          data-ocid="investigation.detail.comments.textarea"
        />
        <Button
          type="button"
          size="sm"
          onClick={handleSubmit}
          disabled={isPending || !text.trim()}
          data-ocid="investigation.detail.comments.submit_button"
        >
          {isPending ? "Posting…" : "Add Comment"}
        </Button>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  children,
}: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[160px_1fr] gap-3 px-4 py-3 items-start">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide pt-0.5">
        {label}
      </span>
      <div>{children}</div>
    </div>
  );
}

// ─── Page root ────────────────────────────────────────────────

type View =
  | { kind: "list" }
  | { kind: "create" }
  | { kind: "detail"; investigationId: RecordId };

export default function InvestigationsPage() {
  const [view, setView] = useState<View>({ kind: "list" });

  // Every logged-in user has full access
  const canCreate = true;
  const canModify = true;

  if (view.kind === "create" && canCreate) {
    return (
      <CreateForm
        onBack={() => setView({ kind: "list" })}
        onCreated={() => setView({ kind: "list" })}
      />
    );
  }

  if (view.kind === "detail") {
    return (
      <DetailView
        investigationId={view.investigationId}
        onBack={() => setView({ kind: "list" })}
        canModify={canModify}
      />
    );
  }

  return (
    <ListView
      onNew={() => setView({ kind: "create" })}
      onDetail={(id) => setView({ kind: "detail", investigationId: id })}
      canCreate={canCreate}
    />
  );
}
