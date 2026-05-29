import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CheckCircle2, PenLine, Plus, ShieldX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CapaStatus as CapaStatusEnum } from "../backend.d";
import type { ESignature, UserId } from "../backend.d";
import { FileUpload, type UploadedFile } from "../components/FileUpload";
import {
  DateField,
  FieldWrapper,
  SelectField,
  TextField,
  TextareaField,
} from "../components/FormField";
import { CapaStatusBadge } from "../components/StatusBadge";
import {
  useCreateCapa,
  useListCapas,
  useListDeviations,
  useRevokeCapaESignature,
  useSignCapa,
  useUpdateCapaStatus,
} from "../hooks/useBackend";
import type { Capa, CapaStatus, RecordId } from "../types";

type View = "list" | "create" | "detail";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: CapaStatusEnum.open, label: "Open" },
  { value: CapaStatusEnum.inProgress, label: "In Progress" },
  { value: CapaStatusEnum.completed, label: "Completed" },
];

const STATUS_TRANSITIONS: Partial<Record<CapaStatus, CapaStatus>> = {
  [CapaStatusEnum.open]: CapaStatusEnum.inProgress,
  [CapaStatusEnum.inProgress]: CapaStatusEnum.completed,
};

const STATUS_ADVANCE_LABEL: Partial<Record<CapaStatus, string>> = {
  [CapaStatusEnum.open]: "Start Progress",
  [CapaStatusEnum.inProgress]: "Mark Completed",
};

// ─── Create Form ──────────────────────────────────────────────

interface CreateFormProps {
  onCancel: () => void;
  onCreated: () => void;
}

interface FormErrors {
  actionPlan?: string;
  responsiblePerson?: string;
  deadline?: string;
}

function CreateCapaForm({ onCancel, onCreated }: CreateFormProps) {
  const [actionPlan, setActionPlan] = useState("");
  const [responsiblePerson, setResponsiblePerson] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<string>(CapaStatusEnum.open);
  const [deviationIdStr, setDeviationIdStr] = useState("");
  const [attachments, setAttachments] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  const createCapa = useCreateCapa();
  const { data: deviations = [] } = useListDeviations();

  const deviationOptions = [
    { value: "", label: "None" },
    ...deviations.map((d) => ({
      value: String(d.id),
      label: d.title.length > 50 ? `${d.title.slice(0, 50)}…` : d.title,
    })),
  ];

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!actionPlan.trim()) next.actionPlan = "Action plan is required.";
    if (!responsiblePerson.trim())
      next.responsiblePerson = "Responsible person is required.";
    if (!deadline) next.deadline = "Deadline is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const deadlineTs = BigInt(new Date(deadline).getTime()) * 1_000_000n;
    const deviationId = deviationIdStr
      ? (BigInt(deviationIdStr) as RecordId)
      : (0n as RecordId);
    createCapa.mutate(
      {
        deviationId,
        actionPlan: actionPlan.trim(),
        // responsiblePerson is typed as Principal but ICP accepts principal text at the transport layer
        responsiblePerson: responsiblePerson.trim() as unknown as UserId,
        deadline: deadlineTs,
        status: status as CapaStatus,
        attachmentFilename: attachments[0]?.filename,
      },
      { onSuccess: onCreated },
    );
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Back"
          data-ocid="capa.back_button"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="text-base font-semibold text-foreground">Create CAPA</h2>
      </div>
      <div className="space-y-4">
        <TextareaField
          id="actionPlan"
          label="Action Plan"
          value={actionPlan}
          onChange={setActionPlan}
          placeholder="Describe the corrective and preventive actions…"
          required
          rows={5}
          error={errors.actionPlan}
          data-ocid="capa.action_plan.textarea"
        />
        <div className="grid grid-cols-2 gap-4">
          <TextField
            id="responsiblePerson"
            label="Responsible Person"
            value={responsiblePerson}
            onChange={setResponsiblePerson}
            placeholder="Full name"
            required
            error={errors.responsiblePerson}
            data-ocid="capa.responsible_person.input"
          />
          <DateField
            id="deadline"
            label="Deadline"
            value={deadline}
            onChange={setDeadline}
            required
            error={errors.deadline}
            data-ocid="capa.deadline.input"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            id="status"
            label="Status"
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS}
            data-ocid="capa.status.select"
          />
          <SelectField
            id="deviationId"
            label="Linked Deviation"
            value={deviationIdStr}
            onChange={setDeviationIdStr}
            options={deviationOptions}
            placeholder="None"
            data-ocid="capa.deviation.select"
          />
        </div>
        <FieldWrapper label="Attachments">
          <FileUpload
            value={attachments}
            onChange={setAttachments}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg"
          />
        </FieldWrapper>
      </div>
      {createCapa.isError && (
        <p
          className="text-sm text-destructive"
          data-ocid="capa.create.error_state"
        >
          Failed to create CAPA. Please try again.
        </p>
      )}
      <div className="flex items-center gap-3 pt-2">
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={createCapa.isPending}
          data-ocid="capa.submit_button"
        >
          {createCapa.isPending ? "Creating…" : "Create CAPA"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          data-ocid="capa.cancel_button"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

// ─── E-Signature Section ─────────────────────────────────────

function formatShortPrincipal(p: { toString(): string }): string {
  const s = p.toString();
  if (s.length <= 16) return s;
  return `${s.slice(0, 8)}…${s.slice(-6)}`;
}

function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts / 1_000_000n)).toLocaleString();
}

interface ESignatureSectionProps {
  capaId: RecordId;
  sig: ESignature | undefined;
  canSign: boolean;
  isAdmin: boolean;
}

function ESignatureSection({
  capaId,
  sig,
  canSign,
  isAdmin,
}: ESignatureSectionProps) {
  const [signOpen, setSignOpen] = useState(false);
  const [signNote, setSignNote] = useState("");
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [revokeReason, setRevokeReason] = useState("");

  const signCapa = useSignCapa();
  const revokeEsig = useRevokeCapaESignature();

  const isRevoked = !!sig?.revokedAt;

  const handleSign = () => {
    signCapa.mutate(
      { id: capaId, note: signNote.trim() || null },
      {
        onSuccess: (res) => {
          if (res.__kind__ === "err") {
            toast.error(`Failed to sign: ${res.err}`);
            return;
          }
          toast.success("CAPA signed and approved.");
          setSignOpen(false);
          setSignNote("");
        },
        onError: () => toast.error("Failed to sign CAPA."),
      },
    );
  };

  const handleRevoke = () => {
    revokeEsig.mutate(
      { id: capaId, reason: revokeReason.trim() || null },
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
    <div className="space-y-3">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        E-Signature
      </p>

      {!sig ? (
        // No signature yet
        <div className="flex items-center gap-3">
          {canSign ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSignOpen(true)}
              data-ocid="capa.esignature.sign_button"
            >
              <PenLine className="w-3.5 h-3.5 mr-1.5" />
              Sign &amp; Approve
            </Button>
          ) : (
            <p
              className="text-sm text-muted-foreground italic"
              data-ocid="capa.esignature.awaiting"
            >
              Awaiting sign-off.
            </p>
          )}
        </div>
      ) : isRevoked ? (
        // Revoked
        <div className="e-signature-panel">
          <div className="flex items-start gap-2">
            <ShieldX className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="e-signature-signer text-destructive">
                Revoked by Admin on{" "}
                {sig.revokedAt ? formatTimestamp(sig.revokedAt) : "—"}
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
        // Active signature
        <div className="e-signature-panel" data-ocid="capa.esignature.panel">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p
                  className="e-signature-signer"
                  data-ocid="capa.esignature.signer"
                >
                  Signed by {formatShortPrincipal(sig.signerPrincipal)}
                </p>
                <p
                  className="e-signature-timestamp"
                  data-ocid="capa.esignature.timestamp"
                >
                  {formatTimestamp(sig.signedAt)}
                </p>
                {sig.note && (
                  <p
                    className="e-signature-note"
                    data-ocid="capa.esignature.note"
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
                data-ocid="capa.esignature.revoke_button"
              >
                Revoke Signature
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sign modal */}
      {signOpen && (
        <dialog
          className="approval-modal-overlay"
          open
          data-ocid="capa.esignature.sign_dialog"
        >
          <div className="approval-modal-content">
            <h3 className="text-base font-semibold text-foreground mb-1">
              Sign &amp; Approve CAPA
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              You are signing off on this CAPA completion. This action creates a
              tamper-evident record.
            </p>
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="sign-note"
                  className="block text-xs font-medium text-muted-foreground mb-1"
                >
                  Note (optional)
                </label>
                <textarea
                  id="sign-note"
                  value={signNote}
                  onChange={(e) => setSignNote(e.target.value)}
                  placeholder="Add a note to your signature…"
                  rows={3}
                  className="w-full rounded border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  data-ocid="capa.esignature.sign_note.textarea"
                />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Button
                  type="button"
                  onClick={handleSign}
                  disabled={signCapa.isPending}
                  data-ocid="capa.esignature.sign_confirm_button"
                >
                  {signCapa.isPending ? "Signing…" : "Confirm Signature"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSignOpen(false);
                    setSignNote("");
                  }}
                  data-ocid="capa.esignature.sign_cancel_button"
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
          data-ocid="capa.esignature.revoke_dialog"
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
                  htmlFor="revoke-reason"
                  className="block text-xs font-medium text-muted-foreground mb-1"
                >
                  Reason (optional)
                </label>
                <textarea
                  id="revoke-reason"
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="Explain why the signature is being revoked…"
                  rows={3}
                  className="w-full rounded border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  data-ocid="capa.esignature.revoke_reason.textarea"
                />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleRevoke}
                  disabled={revokeEsig.isPending}
                  data-ocid="capa.esignature.revoke_confirm_button"
                >
                  {revokeEsig.isPending ? "Revoking…" : "Revoke Signature"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRevokeOpen(false);
                    setRevokeReason("");
                  }}
                  data-ocid="capa.esignature.revoke_cancel_button"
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

// ─── Detail View ──────────────────────────────────────────────

interface DetailViewProps {
  capa: Capa;
  onBack: () => void;
  canAdvanceStatus: boolean;
  isAdmin: boolean;
}

function CapaDetail({
  capa,
  onBack,
  canAdvanceStatus,
  isAdmin,
}: DetailViewProps) {
  const updateStatus = useUpdateCapaStatus();
  const { data: deviations = [] } = useListDeviations();
  const deviation = deviations.find((d) => d.id === capa.deviationId);
  const nextStatus = STATUS_TRANSITIONS[capa.status];
  const advanceLabel = STATUS_ADVANCE_LABEL[capa.status];
  const canSign = true;

  const handleAdvanceStatus = () => {
    if (!nextStatus) return;
    updateStatus.mutate({ id: capa.id, status: nextStatus });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Back"
          data-ocid="capa.detail.back_button"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="text-base font-semibold text-foreground">
          CAPA Details
        </h2>
        <CapaStatusBadge status={capa.status} />
      </div>
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Action Plan
          </p>
          <p
            className="text-sm text-foreground leading-relaxed whitespace-pre-wrap bg-muted/30 rounded px-3 py-2"
            data-ocid="capa.detail.action_plan"
          >
            {capa.actionPlan}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Responsible Person
            </p>
            <p
              className="text-sm text-foreground"
              data-ocid="capa.detail.responsible_person"
            >
              {capa.responsiblePerson.toString()}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Deadline
            </p>
            <p
              className="text-sm text-foreground"
              data-ocid="capa.detail.deadline"
            >
              {new Date(
                Number(capa.deadline / 1_000_000n),
              ).toLocaleDateString()}
            </p>
          </div>
        </div>
        {deviation && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Linked Deviation
            </p>
            <p
              className="text-sm text-foreground"
              data-ocid="capa.detail.deviation"
            >
              {deviation.title}
            </p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Created By
            </p>
            <p className="text-sm text-foreground font-mono truncate">
              {capa.createdBy.toString()}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Created At
            </p>
            <p className="text-sm text-foreground">
              {new Date(
                Number(capa.createdAt / 1_000_000n),
              ).toLocaleDateString()}
            </p>
          </div>
        </div>
        {capa.attachmentFilename && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Attachments
            </p>
            <ul className="space-y-1">
              <li
                className="text-sm text-foreground flex items-center gap-1.5 bg-muted/30 rounded px-3 py-1.5"
                data-ocid="capa.detail.attachment.1"
              >
                <span className="truncate">{capa.attachmentFilename}</span>
              </li>
            </ul>
          </div>
        )}
      </div>
      <div className="pt-2 border-t border-border">
        <ESignatureSection
          capaId={capa.id}
          sig={capa.eSignature}
          canSign={canSign}
          isAdmin={isAdmin}
        />
      </div>
      {canAdvanceStatus && nextStatus && (
        <div className="pt-2 border-t border-border">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={handleAdvanceStatus}
              disabled={updateStatus.isPending}
              data-ocid="capa.detail.advance_status_button"
            >
              {updateStatus.isPending
                ? "Updating…"
                : (advanceLabel ?? "Advance")}
            </Button>
            <SelectStatusInline
              capaId={String(capa.id)}
              currentStatus={capa.status}
            />
          </div>
          {updateStatus.isError && (
            <p
              className="text-sm text-destructive mt-2"
              data-ocid="capa.detail.update.error_state"
            >
              Failed to update status. Please try again.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Inline Status Select ─────────────────────────────────────

function SelectStatusInline({
  capaId,
  currentStatus,
}: { capaId: string; currentStatus: CapaStatus }) {
  const updateStatus = useUpdateCapaStatus();
  const handleChange = (val: string) => {
    updateStatus.mutate({
      id: BigInt(capaId) as RecordId,
      status: val as CapaStatus,
    });
  };
  return (
    <div className="w-44">
      <SelectField
        id={`status-inline-${capaId}`}
        label=""
        value={currentStatus}
        onChange={handleChange}
        options={STATUS_OPTIONS}
        disabled={updateStatus.isPending}
        data-ocid="capa.detail.status.select"
      />
    </div>
  );
}

// ─── List View ────────────────────────────────────────────────

interface ListViewProps {
  capas: Capa[];
  isLoading: boolean;
  onCreate: () => void;
  onSelect: (capa: Capa) => void;
  canCreate: boolean;
}

function CapaList({
  capas,
  isLoading,
  onCreate,
  onSelect,
  canCreate,
}: ListViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">CAPA</h2>
        {canCreate && (
          <Button
            type="button"
            size="sm"
            onClick={onCreate}
            data-ocid="capa.add_button"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add CAPA
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="capa.loading_state">
          {["sk1", "sk2", "sk3", "sk4"].map((k) => (
            <Skeleton key={k} className="h-10 w-full rounded" />
          ))}
        </div>
      ) : capas.length === 0 ? (
        <div
          className="text-center py-12 text-muted-foreground text-sm"
          data-ocid="capa.empty_state"
        >
          <p className="font-medium text-foreground mb-1">No CAPAs yet</p>
          <p>
            {canCreate
              ? "Create a CAPA to track corrective and preventive actions."
              : "No CAPAs available."}
          </p>
        </div>
      ) : (
        <div className="border border-border rounded overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Action Plan
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Responsible Person
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Deadline
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {capas.map((capa, index) => (
                <tr
                  key={String(capa.id)}
                  onClick={() => onSelect(capa)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") onSelect(capa);
                  }}
                  tabIndex={0}
                  className="border-b border-border last:border-0 hover:bg-muted/20 cursor-pointer transition-colors focus:outline-none focus:bg-muted/20"
                  data-ocid={`capa.item.${index + 1}`}
                >
                  <td className="px-4 py-3 text-foreground max-w-xs">
                    <span className="line-clamp-1">{capa.actionPlan}</span>
                  </td>
                  <td className="px-4 py-3 text-foreground whitespace-nowrap">
                    {capa.responsiblePerson.toString()}
                  </td>
                  <td className="px-4 py-3 text-foreground whitespace-nowrap">
                    {new Date(
                      Number(capa.deadline / 1_000_000n),
                    ).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <CapaStatusBadge status={capa.status} />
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

// ─── Page Root ────────────────────────────────────────────────

export default function CapaPage() {
  const [view, setView] = useState<View>("list");
  const [selectedCapa, setSelectedCapa] = useState<Capa | null>(null);

  const { data: allCapas = [], isLoading } = useListCapas();

  // Every logged-in user has full access
  const canCreate = true;
  const canAdvanceStatus = true;
  const isAdmin = true;

  const capas = allCapas;

  const handleSelect = (capa: Capa) => {
    setSelectedCapa(capa);
    setView("detail");
  };
  const handleBack = () => {
    setSelectedCapa(null);
    setView("list");
  };
  const liveCapa = selectedCapa
    ? (capas.find((c) => c.id === selectedCapa.id) ?? selectedCapa)
    : null;

  return (
    <div className="p-6" data-ocid="capa.page">
      {view === "list" && (
        <CapaList
          capas={capas}
          isLoading={isLoading}
          onCreate={() => setView("create")}
          onSelect={handleSelect}
          canCreate={canCreate}
        />
      )}
      {view === "create" && canCreate && (
        <CreateCapaForm
          onCancel={() => setView("list")}
          onCreated={() => setView("list")}
        />
      )}
      {view === "detail" && liveCapa && (
        <CapaDetail
          capa={liveCapa}
          onBack={handleBack}
          canAdvanceStatus={canAdvanceStatus}
          isAdmin={isAdmin}
        />
      )}
    </div>
  );
}
