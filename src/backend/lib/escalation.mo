import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Common "../types/common";
import DeviationTypes "../types/deviations";
import EscalationTypes "../types/escalation";
import AuditTypes "../types/audit";
import AuditLib "../lib/audit";
import NotificationTypes "../types/notifications";

module {
  let ONE_DAY_NS : Int = 86_400_000_000_000;

  func nextSeverity(s : DeviationTypes.DeviationSeverity) : ?DeviationTypes.DeviationSeverity {
    switch s {
      case (#low) { ?#medium };
      case (#medium) { ?#immediate };
      case (#immediate) { null };
    };
  };

  /// Create a new escalation rule and store it. Returns the created rule.
  public func createRule(
    rules : Map.Map<Common.RecordId, EscalationTypes.EscalationRule>,
    nextId : { var value : Nat },
    caller : Common.UserId,
    args : EscalationTypes.CreateEscalationRuleArgs,
  ) : EscalationTypes.EscalationRule {
    let id = nextId.value;
    nextId.value += 1;
    let rule : EscalationTypes.EscalationRule = {
      id;
      fromSeverity = args.fromSeverity;
      thresholdDays = args.thresholdDays;
      enabled = true;
      createdBy = caller;
      createdAt = Time.now();
    };
    rules.add(id, rule);
    rule;
  };

  /// Return all escalation rules as an array.
  public func listRules(
    rules : Map.Map<Common.RecordId, EscalationTypes.EscalationRule>,
  ) : [EscalationTypes.EscalationRule] {
    rules.values().toArray();
  };

  /// Delete an escalation rule by id. Returns true if it existed and was removed.
  public func deleteRule(
    rules : Map.Map<Common.RecordId, EscalationTypes.EscalationRule>,
    id : Common.RecordId,
  ) : Bool {
    switch (rules.get(id)) {
      case null { false };
      case (?_) {
        rules.remove(id);
        true;
      };
    };
  };

  func sevText(s : DeviationTypes.DeviationSeverity) : Text {
    switch s {
      case (#low) { "low" };
      case (#medium) { "medium" };
      case (#immediate) { "immediate" };
    };
  };

  /// Run escalation check: iterate open deviations, apply matching rules,
  /// escalate severity, append audit entries, create notifications.
  /// Returns the count of escalated deviations.
  public func runCheck(
    rules : Map.Map<Common.RecordId, EscalationTypes.EscalationRule>,
    deviations : List.List<DeviationTypes.Deviation>,
    auditLog : List.List<AuditTypes.AuditEntry>,
    notifications : List.List<NotificationTypes.Notification>,
    nextNotifId : { var value : Nat },
    now : Common.Timestamp,
  ) : Nat {
    var count = 0;

    deviations.mapInPlace(
      func(dev : DeviationTypes.Deviation) : DeviationTypes.Deviation {
        if (dev.status == #closed) {
          dev;
        } else {
          let ageNs : Int = now - dev.createdAt;
          let ageDays : Int = ageNs / ONE_DAY_NS;

          let matchingRule = rules.values().find(
            func(r : EscalationTypes.EscalationRule) : Bool {
              r.enabled and r.fromSeverity == dev.severity and ageDays > r.thresholdDays.toInt();
            }
          );

          switch (matchingRule) {
            case (null) { dev };
            case (?rule) {
              switch (nextSeverity(dev.severity)) {
                case (null) { dev };
                case (?newSeverity) {
                  count += 1;
                  let oldSev = sevText(dev.severity);
                  let newSev = sevText(newSeverity);

                  ignore AuditLib.appendEntry(
                    auditLog,
                    dev.createdBy,
                    #deviation,
                    dev.id,
                    #updated,
                    [{
                      field = "severity";
                      before = oldSev;
                      after = newSev # ": auto-escalate: age > " # rule.thresholdDays.toText() # " days";
                    }],
                  );

                  let notifId = nextNotifId.value;
                  nextNotifId.value += 1;
                  let notif : NotificationTypes.Notification = {
                    id = notifId;
                    recipientId = dev.createdBy;
                    eventType = #escalationTriggered { deviationId = dev.id; escalatedTo = newSev };
                    recordId = dev.id;
                    message = "Deviation #" # dev.id.toText() # " severity escalated from " # oldSev # " to " # newSev # " (age > " # rule.thresholdDays.toText() # " days)";
                    timestamp = now;
                    isRead = false;
                  };
                  notifications.add(notif);

                  { dev with severity = newSeverity };
                };
              };
            };
          };
        };
      }
    );

    count;
  };
};
