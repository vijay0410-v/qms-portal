import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  /// Tamper-evident sign-off record. Can be revoked by an admin.
  public type ESignature = {
    signerPrincipal : Principal;
    signedAt        : Common.Timestamp;
    note            : ?Text;
    revokedBy       : ?Principal;
    revokedAt       : ?Common.Timestamp;
    revokeReason    : ?Text;
  };

  public type CapaStatus = {
    #open;
    #inProgress;
    #completed;
  };

  public type Capa = {
    id : Common.RecordId;
    deviationId : Common.RecordId;
    actionPlan : Text;
    responsiblePerson : Common.UserId;
    deadline : Common.Timestamp;
    status : CapaStatus;
    createdAt : Common.Timestamp;
    createdBy : Common.UserId;
    attachment : ?Storage.ExternalBlob;
    attachmentFilename : ?Text;
    eSignature : ?ESignature;
  };

  public type CreateCapaArgs = {
    deviationId : Common.RecordId;
    actionPlan : Text;
    responsiblePerson : Common.UserId;
    deadline : Common.Timestamp;
    status : CapaStatus;
    attachment : ?Storage.ExternalBlob;
    attachmentFilename : ?Text;
  };

  public type UpdateCapaStatusArgs = {
    id : Common.RecordId;
    status : CapaStatus;
  };
};
