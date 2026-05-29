import Common "common";
import DeviationTypes "deviations";

module {
  public type EscalationRule = {
    id : Common.RecordId;
    fromSeverity : DeviationTypes.DeviationSeverity;
    thresholdDays : Nat;
    enabled : Bool;
    createdBy : Common.UserId;
    createdAt : Common.Timestamp;
  };

  public type CreateEscalationRuleArgs = {
    fromSeverity : DeviationTypes.DeviationSeverity;
    thresholdDays : Nat;
  };
};
