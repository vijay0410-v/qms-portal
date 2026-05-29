import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type Investigation = {
    id : Common.RecordId;
    deviationId : Common.RecordId;
    rootCause : Text;
    assignedTo : Common.UserId;
    comments : [Common.Comment];
    createdAt : Common.Timestamp;
    createdBy : Common.UserId;
    attachment : ?Storage.ExternalBlob;
    attachmentFilename : ?Text;
  };

  public type CreateInvestigationArgs = {
    deviationId : Common.RecordId;
    rootCause : Text;
    assignedTo : Common.UserId;
    attachment : ?Storage.ExternalBlob;
    attachmentFilename : ?Text;
  };
};
