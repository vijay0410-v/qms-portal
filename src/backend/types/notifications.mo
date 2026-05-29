import CommonTypes "common";

module {
  public type NotificationId = Nat;

  public type NotificationEventType = {
    #deviationCreated;
    #deviationStatusChanged;
    #investigationAssigned;
    #investigationCommentAdded;
    #capaCreated;
    #capaStatusChanged;
    #capaDeadlineApproaching;
    #capaOverdue;
    #newUserPendingApproval : { userId : CommonTypes.UserId; requestedAt : CommonTypes.Timestamp };
    #slaApproaching         : { deviationId : CommonTypes.RecordId; deadline : Int };
    #slaBreached            : { deviationId : CommonTypes.RecordId; deadline : Int };
    #escalationTriggered    : { deviationId : CommonTypes.RecordId; escalatedTo : Text };
    #eSignatureRevoked      : { recordId : CommonTypes.RecordId; recordType : Text; revokedBy : Principal };
  };

  public type Notification = {
    id : NotificationId;
    recipientId : CommonTypes.UserId;
    eventType : NotificationEventType;
    recordId : CommonTypes.RecordId;
    message : Text;
    timestamp : CommonTypes.Timestamp;
    isRead : Bool;
  };
};
