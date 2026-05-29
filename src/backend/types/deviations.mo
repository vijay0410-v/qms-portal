import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";
import CapaTypes "capa";

module {
  /// Re-export ESignature alias so deviations-api can reference it cleanly.
  public type CapaESignature = CapaTypes.ESignature;
  public type DeviationSeverity = {
    #low;
    #medium;
    #immediate;
  };

  public type DeviationStatus = {
    #draft;
    #submitted;
    #inProgress;
    #closed;
  };

  public type Deviation = {
    id : Common.RecordId;
    title : Text;
    description : Text;
    department : Text;
    severity : DeviationSeverity;
    status : DeviationStatus;
    date : Common.Timestamp;
    createdAt : Common.Timestamp;
    createdBy : Common.UserId;
    attachment : ?Storage.ExternalBlob;
    attachmentFilename : ?Text;
    comments : [Common.Comment];
    slaDeadline : ?Int;
    slaStatus   : ?Text;
    eSignature  : ?CapaESignature;
  };

  public type CreateDeviationArgs = {
    title : Text;
    description : Text;
    department : Text;
    severity : DeviationSeverity;
    date : Common.Timestamp;
    attachment : ?Storage.ExternalBlob;
    attachmentFilename : ?Text;
  };

  public type UpdateDeviationStatusArgs = {
    id : Common.RecordId;
    status : DeviationStatus;
  };
};
