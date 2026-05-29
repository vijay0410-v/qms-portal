import Common "common";

module {
  public type AuditAction = {
    #created;
    #updated;
    #statusChanged;
    #deleted;
    #commentAdded;
  };

  public type AuditRecordType = {
    #deviation;
    #investigation;
    #capa;
  };

  public type AuditFieldChange = {
    field : Text;
    before : Text;
    after : Text;
  };

  public type AuditEntry = {
    id : Common.RecordId;
    timestamp : Common.Timestamp;
    performedBy : Common.UserId;
    recordType : AuditRecordType;
    recordId : Common.RecordId;
    action : AuditAction;
    changes : [AuditFieldChange];
  };
};
