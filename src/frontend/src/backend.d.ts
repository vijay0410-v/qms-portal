import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Timestamp = bigint;
export interface Investigation {
    id: RecordId;
    assignedTo: UserId;
    createdAt: Timestamp;
    createdBy: UserId;
    comments: Array<Comment>;
    deviationId: RecordId;
    attachment?: ExternalBlob;
    rootCause: string;
    attachmentFilename?: string;
}
export interface Deviation {
    id: RecordId;
    status: DeviationStatus;
    title: string;
    slaDeadline?: bigint;
    date: Timestamp;
    createdAt: Timestamp;
    createdBy: UserId;
    description: string;
    eSignature?: CapaESignature;
    severity: DeviationSeverity;
    comments: Array<Comment>;
    department: string;
    attachment?: ExternalBlob;
    slaStatus?: string;
    attachmentFilename?: string;
}
export interface AuditEntry {
    id: RecordId;
    action: AuditAction;
    recordType: AuditRecordType;
    performedBy: UserId;
    timestamp: Timestamp;
    recordId: RecordId;
    changes: Array<AuditFieldChange>;
}
export interface CreateCapaArgs {
    status: CapaStatus;
    actionPlan: string;
    deadline: Timestamp;
    deviationId: RecordId;
    attachment?: ExternalBlob;
    responsiblePerson: UserId;
    attachmentFilename?: string;
}
export type RecordId = bigint;
export interface CapaESignature {
    signerPrincipal: Principal;
    note?: string;
    signedAt: Timestamp;
    revokeReason?: string;
    revokedAt?: Timestamp;
    revokedBy?: Principal;
}
export interface AuditFieldChange {
    field: string;
    after: string;
    before: string;
}
export interface UpdateDeviationStatusArgs {
    id: RecordId;
    status: DeviationStatus;
}
export interface UpdateCapaStatusArgs {
    id: RecordId;
    status: CapaStatus;
}
export interface EscalationRule {
    id: RecordId;
    createdAt: Timestamp;
    createdBy: UserId;
    fromSeverity: DeviationSeverity;
    enabled: boolean;
    thresholdDays: bigint;
}
export interface Capa {
    id: RecordId;
    status: CapaStatus;
    createdAt: Timestamp;
    createdBy: UserId;
    actionPlan: string;
    deadline: Timestamp;
    eSignature?: ESignature;
    deviationId: RecordId;
    attachment?: ExternalBlob;
    responsiblePerson: UserId;
    attachmentFilename?: string;
}
export interface Comment {
    id: bigint;
    createdAt: Timestamp;
    createdBy: Principal;
    text: string;
}
export interface DepartmentTrendMonth {
    month: string;
    count: bigint;
    department: string;
}
export interface CreateInvestigationArgs {
    assignedTo: UserId;
    deviationId: RecordId;
    attachment?: ExternalBlob;
    rootCause: string;
    attachmentFilename?: string;
}
export interface DeviationTrendMonth {
    low: bigint;
    month: string;
    immediate: bigint;
    medium: bigint;
}
export interface CreateDeviationArgs {
    title: string;
    date: Timestamp;
    description: string;
    severity: DeviationSeverity;
    department: string;
    attachment?: ExternalBlob;
    attachmentFilename?: string;
}
export interface ReportSummary {
    deviationsMedium: bigint;
    deviationsClosed: bigint;
    deviationsImmediate: bigint;
    deviationsLow: bigint;
    capasClosed: bigint;
    investigationsOpen: bigint;
    capasPending: bigint;
}
export type UserId = Principal;
export type NotificationId = bigint;
export interface Notification {
    id: NotificationId;
    isRead: boolean;
    message: string;
    timestamp: Timestamp;
    recordId: RecordId;
    recipientId: UserId;
    eventType: NotificationEventType;
}
export interface CreateEscalationRuleArgs {
    fromSeverity: DeviationSeverity;
    thresholdDays: bigint;
}
export interface DeviationReportRow {
    id: bigint;
    status: string;
    createdAt: bigint;
    createdBy: string;
    severity: string;
    department: string;
}
export type NotificationEventType = {
    __kind__: "deviationCreated";
    deviationCreated: null;
} | {
    __kind__: "capaOverdue";
    capaOverdue: null;
} | {
    __kind__: "capaStatusChanged";
    capaStatusChanged: null;
} | {
    __kind__: "eSignatureRevoked";
    eSignatureRevoked: {
        recordType: string;
        recordId: RecordId;
        revokedBy: Principal;
    };
} | {
    __kind__: "capaDeadlineApproaching";
    capaDeadlineApproaching: null;
} | {
    __kind__: "investigationAssigned";
    investigationAssigned: null;
} | {
    __kind__: "slaApproaching";
    slaApproaching: {
        deadline: bigint;
        deviationId: RecordId;
    };
} | {
    __kind__: "capaCreated";
    capaCreated: null;
} | {
    __kind__: "escalationTriggered";
    escalationTriggered: {
        deviationId: RecordId;
        escalatedTo: string;
    };
} | {
    __kind__: "investigationCommentAdded";
    investigationCommentAdded: null;
} | {
    __kind__: "newUserPendingApproval";
    newUserPendingApproval: {
        userId: UserId;
        requestedAt: Timestamp;
    };
} | {
    __kind__: "slaBreached";
    slaBreached: {
        deadline: bigint;
        deviationId: RecordId;
    };
} | {
    __kind__: "deviationStatusChanged";
    deviationStatusChanged: null;
};
export interface ESignature {
    signerPrincipal: Principal;
    note?: string;
    signedAt: Timestamp;
    revokeReason?: string;
    revokedAt?: Timestamp;
    revokedBy?: Principal;
}
export enum AuditAction {
    created = "created",
    deleted = "deleted",
    commentAdded = "commentAdded",
    updated = "updated",
    statusChanged = "statusChanged"
}
export enum AuditRecordType {
    investigation = "investigation",
    capa = "capa",
    deviation = "deviation"
}
export enum CapaStatus {
    open = "open",
    completed = "completed",
    inProgress = "inProgress"
}
export enum DeviationSeverity {
    low = "low",
    immediate = "immediate",
    medium = "medium"
}
export enum DeviationStatus {
    closed = "closed",
    submitted = "submitted",
    draft = "draft",
    inProgress = "inProgress"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCommentToDeviation(deviationId: RecordId, text: string): Promise<boolean>;
    addCommentToInvestigation(investigationId: RecordId, text: string): Promise<boolean>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkCapaDeadlines(): Promise<bigint>;
    checkSlaDeadlines(): Promise<bigint>;
    createCapa(args: CreateCapaArgs): Promise<Capa>;
    createDeviation(args: CreateDeviationArgs): Promise<Deviation>;
    createEscalationRule(args: CreateEscalationRuleArgs): Promise<EscalationRule>;
    createInvestigation(args: CreateInvestigationArgs): Promise<Investigation>;
    deleteEscalationRule(id: bigint): Promise<boolean>;
    getCallerUserRole(): Promise<UserRole>;
    getCapa(id: RecordId): Promise<Capa | null>;
    getDepartmentTrendsByMonth(): Promise<Array<DepartmentTrendMonth>>;
    getDeviation(id: RecordId): Promise<Deviation | null>;
    getDeviationTrendsByMonth(): Promise<Array<DeviationTrendMonth>>;
    getFullDeviationReport(): Promise<Array<DeviationReportRow>>;
    getInvestigation(id: RecordId): Promise<Investigation | null>;
    getMyNotifications(): Promise<Array<Notification>>;
    getReportSummary(): Promise<ReportSummary>;
    getUnreadCount(): Promise<bigint>;
    isCallerAdmin(): Promise<boolean>;
    listAuditLog(): Promise<Array<AuditEntry>>;
    listAuditLogByRecord(recordType: AuditRecordType, recordId: RecordId): Promise<Array<AuditEntry>>;
    listCapas(): Promise<Array<Capa>>;
    listCapasByDeviation(deviationId: RecordId): Promise<Array<Capa>>;
    listDeviations(): Promise<Array<Deviation>>;
    listEscalationRules(): Promise<Array<EscalationRule>>;
    listInvestigations(): Promise<Array<Investigation>>;
    listInvestigationsByDeviation(deviationId: RecordId): Promise<Array<Investigation>>;
    markAllRead(): Promise<void>;
    revokeCapaESignature(id: RecordId, reason: string | null): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    revokeDeviationESignature(id: RecordId, reason: string | null): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    runEscalationCheck(): Promise<bigint>;
    setSlaDeadline(id: RecordId, deadline: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    signCapa(id: RecordId, note: string | null): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    signDeviation(id: RecordId, note: string | null): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateCapaStatus(args: UpdateCapaStatusArgs): Promise<boolean>;
    updateDeviationStatus(args: UpdateDeviationStatusArgs): Promise<boolean>;
}
