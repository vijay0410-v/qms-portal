import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import DeviationTypes "../types/deviations";
import EscalationTypes "../types/escalation";
import AuditTypes "../types/audit";
import NotificationTypes "../types/notifications";
import EscalationLib "../lib/escalation";

mixin (
  escalationRules : Map.Map<Common.RecordId, EscalationTypes.EscalationRule>,
  nextEscalationRuleId : { var value : Nat },
  deviations : List.List<DeviationTypes.Deviation>,
  auditLog : List.List<AuditTypes.AuditEntry>,
  notifications : List.List<NotificationTypes.Notification>,
  nextNotifId : { var value : Nat },
) {
  public shared ({ caller }) func createEscalationRule(
    args : EscalationTypes.CreateEscalationRuleArgs,
  ) : async EscalationTypes.EscalationRule {
    EscalationLib.createRule(escalationRules, nextEscalationRuleId, caller, args);
  };

  public query ({ caller }) func listEscalationRules() : async [EscalationTypes.EscalationRule] {
    EscalationLib.listRules(escalationRules);
  };

  public shared ({ caller }) func deleteEscalationRule(id : Nat) : async Bool {
    EscalationLib.deleteRule(escalationRules, id);
  };

  public shared ({ caller }) func runEscalationCheck() : async Nat {
    EscalationLib.runCheck(
      escalationRules,
      deviations,
      auditLog,
      notifications,
      nextNotifId,
      Time.now(),
    );
  };
};
