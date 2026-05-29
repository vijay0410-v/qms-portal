import List "mo:core/List";
import AuditTypes "../types/audit";
import Common "../types/common";
import AuditLib "../lib/audit";

mixin (
  auditLog : List.List<AuditTypes.AuditEntry>,
) {
  public query ({ caller }) func listAuditLog() : async [AuditTypes.AuditEntry] {
    AuditLib.listEntries(auditLog);
  };

  public query ({ caller }) func listAuditLogByRecord(
    recordType : AuditTypes.AuditRecordType,
    recordId : Common.RecordId,
  ) : async [AuditTypes.AuditEntry] {
    AuditLib.listByRecord(auditLog, recordType, recordId);
  };
};
