import List "mo:core/List";
import Time "mo:core/Time";
import AuditTypes "../types/audit";
import Common "../types/common";

module {
  public func appendEntry(
    auditLog : List.List<AuditTypes.AuditEntry>,
    performedBy : Common.UserId,
    recordType : AuditTypes.AuditRecordType,
    recordId : Common.RecordId,
    action : AuditTypes.AuditAction,
    changes : [AuditTypes.AuditFieldChange],
  ) : AuditTypes.AuditEntry {
    let id = auditLog.size();
    let entry : AuditTypes.AuditEntry = {
      id;
      timestamp = Time.now();
      performedBy;
      recordType;
      recordId;
      action;
      changes;
    };
    auditLog.add(entry);
    entry;
  };

  public func listEntries(
    auditLog : List.List<AuditTypes.AuditEntry>,
  ) : [AuditTypes.AuditEntry] {
    auditLog.toArray();
  };

  public func listByRecord(
    auditLog : List.List<AuditTypes.AuditEntry>,
    recordType : AuditTypes.AuditRecordType,
    recordId : Common.RecordId,
  ) : [AuditTypes.AuditEntry] {
    auditLog.filter(func(e) {
      e.recordType == recordType and e.recordId == recordId
    }).toArray();
  };
};
