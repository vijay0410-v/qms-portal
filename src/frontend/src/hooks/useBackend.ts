import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { backendInterface } from "../backend.d";
import type {
  AuditEntry,
  AuditRecordType,
  Capa,
  CreateCapaArgs,
  CreateDeviationArgs,
  CreateEscalationRuleArgs,
  CreateInvestigationArgs,
  Deviation,
  EscalationRule,
  Investigation,
  Notification,
  RecordId,
  ReportSummary,
  UpdateCapaStatusArgs,
  UpdateDeviationStatusArgs,
} from "../types";

function useQmsActor() {
  const { actor, isFetching } = useActor(createActor);
  return { actor: actor as unknown as backendInterface | null, isFetching };
}

// ──────────────────────────────────────────────────────────────
// DEVIATIONS
// ──────────────────────────────────────────────────────────────

export function useListDeviations() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Deviation[]>({
    queryKey: ["deviations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listDeviations();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetDeviation(id: RecordId) {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Deviation | null>({
    queryKey: ["deviation", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return (await actor.getDeviation(id)) ?? null;
    },
    enabled: !!actor && !actorFetching && !!id,
  });
}

export function useCreateDeviation() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<Deviation, Error, CreateDeviationArgs>({
    mutationFn: async (args) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createDeviation(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      queryClient.invalidateQueries({ queryKey: ["report"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useUpdateDeviationStatus() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, UpdateDeviationStatusArgs>({
    mutationFn: async (args) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateDeviationStatus(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useAddCommentToDeviation() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, { deviationId: bigint; text: string }>({
    mutationFn: async ({ deviationId, text }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addCommentToDeviation(deviationId, text);
    },
    onSuccess: (_data, { deviationId }) => {
      queryClient.invalidateQueries({
        queryKey: ["deviation", deviationId.toString()],
      });
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useSetSlaDeadline() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<
    { __kind__: "ok"; ok: null } | { __kind__: "err"; err: string },
    Error,
    { id: bigint; deadline: bigint }
  >({
    mutationFn: async ({ id, deadline }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setSlaDeadline(id, deadline);
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["deviation", id.toString()] });
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
    },
  });
}

export function useCheckSlaDeadlines() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<bigint, Error, void>({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.checkSlaDeadlines();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

// ──────────────────────────────────────────────────────────────
// INVESTIGATIONS
// ──────────────────────────────────────────────────────────────

export function useListInvestigations() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Investigation[]>({
    queryKey: ["investigations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listInvestigations();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetInvestigation(id: RecordId) {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Investigation | null>({
    queryKey: ["investigation", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return (await actor.getInvestigation(id)) ?? null;
    },
    enabled: !!actor && !actorFetching && !!id,
  });
}

export function useListInvestigationsByDeviation(deviationId: RecordId) {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Investigation[]>({
    queryKey: ["investigations", "by-deviation", deviationId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listInvestigationsByDeviation(deviationId);
    },
    enabled: !!actor && !actorFetching && !!deviationId,
  });
}

export function useCreateInvestigation() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<Investigation, Error, CreateInvestigationArgs>({
    mutationFn: async (args) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createInvestigation(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investigations"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useAddCommentToInvestigation() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, { investigationId: bigint; text: string }>(
    {
      mutationFn: async ({ investigationId, text }) => {
        if (!actor) throw new Error("Actor not available");
        return actor.addCommentToInvestigation(investigationId, text);
      },
      onSuccess: (_data, { investigationId }) => {
        queryClient.invalidateQueries({
          queryKey: ["investigation", investigationId.toString()],
        });
        queryClient.invalidateQueries({ queryKey: ["investigations"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      },
    },
  );
}

// ──────────────────────────────────────────────────────────────
// CAPA
// ──────────────────────────────────────────────────────────────

export function useListCapas() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Capa[]>({
    queryKey: ["capas"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCapas();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useListCapasByDeviation(deviationId: RecordId) {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Capa[]>({
    queryKey: ["capas", "by-deviation", deviationId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCapasByDeviation(deviationId);
    },
    enabled: !!actor && !actorFetching && !!deviationId,
  });
}

export function useCreateCapa() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<Capa, Error, CreateCapaArgs>({
    mutationFn: async (args) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createCapa(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["capas"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useUpdateCapaStatus() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, UpdateCapaStatusArgs>({
    mutationFn: async (args) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateCapaStatus(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["capas"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
export function useSignCapa() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<
    { __kind__: "ok"; ok: null } | { __kind__: "err"; err: string },
    Error,
    { id: RecordId; note: string | null }
  >({
    mutationFn: async ({ id, note }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.signCapa(id, note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["capas"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useRevokeCapaESignature() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<
    { __kind__: "ok"; ok: null } | { __kind__: "err"; err: string },
    Error,
    { id: RecordId; reason: string | null }
  >({
    mutationFn: async ({ id, reason }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.revokeCapaESignature(id, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["capas"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

// ──────────────────────────────────────────────────────────────
// AUDIT
// ──────────────────────────────────────────────────────────────

export function useListAuditEntries() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<AuditEntry[]>({
    queryKey: ["audit"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAuditLog();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useListAuditEntriesByRecord(
  recordType: AuditRecordType,
  recordId: RecordId,
) {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<AuditEntry[]>({
    queryKey: ["audit", recordType, recordId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAuditLogByRecord(recordType, recordId);
    },
    enabled: !!actor && !actorFetching && !!recordId,
  });
}

// ──────────────────────────────────────────────────────────────
// REPORTS
// ──────────────────────────────────────────────────────────────

export function useGetReportSummary() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<ReportSummary | null>({
    queryKey: ["report"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getReportSummary();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetDeviationTrends() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery({
    queryKey: ["report", "deviation-trends"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.getDeviationTrendsByMonth();
      return raw.map((r) => ({
        month: r.month,
        low: Number(r.low),
        medium: Number(r.medium),
        immediate: Number(r.immediate),
      }));
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetDepartmentTrends() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery({
    queryKey: ["report", "department-trends"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.getDepartmentTrendsByMonth();
      return raw.map((r) => ({
        month: r.month,
        department: r.department,
        count: Number(r.count),
      }));
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetFullDeviationReport() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery({
    queryKey: ["report", "full-deviation"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.getFullDeviationReport();
      return raw.map((r) => ({
        id: r.id.toString(),
        severity: r.severity,
        department: r.department,
        status: r.status,
        createdBy: r.createdBy.toString(),
        createdAt: new Date(Number(r.createdAt / 1_000_000n)).toLocaleString(),
      }));
    },
    enabled: !!actor && !actorFetching,
  });
}

// ──────────────────────────────────────────────────────────────
// NOTIFICATIONS
// ──────────────────────────────────────────────────────────────

export function useGetMyNotifications() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<Notification[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyNotifications();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 30_000,
  });
}

export function useGetUnreadCount() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<bigint>({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => {
      if (!actor) return 0n;
      return actor.getUnreadCount();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 30_000,
  });
}

export function useMarkAllRead() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<void, Error, void>({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.markAllRead();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

// ──────────────────────────────────────────────────────────────
// ESCALATION RULES
// ──────────────────────────────────────────────────────────────

export function useListEscalationRules() {
  const { actor, isFetching: actorFetching } = useQmsActor();
  return useQuery<EscalationRule[]>({
    queryKey: ["escalation-rules"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listEscalationRules();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateEscalationRule() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<EscalationRule, Error, CreateEscalationRuleArgs>({
    mutationFn: async (args) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createEscalationRule(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["escalation-rules"] });
    },
  });
}

export function useDeleteEscalationRule() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, bigint>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteEscalationRule(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["escalation-rules"] });
    },
  });
}

export function useRunEscalationCheck() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<bigint, Error, void>({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.runEscalationCheck();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useCheckCapaDeadlines() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<bigint, Error, void>({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.checkCapaDeadlines();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["capas"] });
    },
  });
}

export function useSignDeviation() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<
    { __kind__: "ok"; ok: null } | { __kind__: "err"; err: string },
    Error,
    { id: bigint; note: string | null }
  >({
    mutationFn: async ({ id, note }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.signDeviation(id, note);
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
      queryClient.invalidateQueries({ queryKey: ["deviation", id.toString()] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useRevokeDeviationESignature() {
  const { actor } = useQmsActor();
  const queryClient = useQueryClient();
  return useMutation<
    { __kind__: "ok"; ok: null } | { __kind__: "err"; err: string },
    Error,
    { id: bigint; reason: string | null }
  >({
    mutationFn: async ({ id, reason }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.revokeDeviationESignature(id, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deviations"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}
