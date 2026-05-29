import List "mo:core/List";
import Time "mo:core/Time";
import InvestigationTypes "../types/investigations";
import NotificationTypes "../types/notifications";
import AuditTypes "../types/audit";
import Common "../types/common";
import InvestigationLib "../lib/investigations";
import NotificationLib "../lib/notifications";
import AuditLib "../lib/audit";

mixin (
  investigations : List.List<InvestigationTypes.Investigation>,
  auditLog : List.List<AuditTypes.AuditEntry>,
  notifications : List.List<NotificationTypes.Notification>,
  nextNotificationId : { var value : Nat },
) {
  public shared ({ caller }) func createInvestigation(
    args : InvestigationTypes.CreateInvestigationArgs,
  ) : async InvestigationTypes.Investigation {
    let investigation = InvestigationLib.createInvestigation(investigations, caller, args);
    ignore AuditLib.appendEntry(auditLog, caller, #investigation, investigation.id, #created, []);
    let now = Time.now();
    ignore NotificationLib.create(
      notifications,
      nextNotificationId,
      investigation.assignedTo,
      #investigationAssigned,
      investigation.id,
      "You have been assigned to investigation #" # investigation.id.toText(),
      now,
    );
    investigation;
  };

  public query ({ caller }) func getInvestigation(
    id : Common.RecordId,
  ) : async ?InvestigationTypes.Investigation {
    InvestigationLib.getInvestigation(investigations, id);
  };

  public query ({ caller }) func listInvestigations() : async [InvestigationTypes.Investigation] {
    InvestigationLib.listInvestigations(investigations);
  };

  public query ({ caller }) func listInvestigationsByDeviation(
    deviationId : Common.RecordId,
  ) : async [InvestigationTypes.Investigation] {
    InvestigationLib.listByDeviation(investigations, deviationId);
  };

  public shared ({ caller }) func addCommentToInvestigation(
    investigationId : Common.RecordId,
    text : Text,
  ) : async Bool {
    let result = InvestigationLib.addComment(investigations, investigationId, caller, text);
    switch (result) {
      case null { false };
      case (?updated) {
        ignore AuditLib.appendEntry(
          auditLog, caller, #investigation, investigationId, #commentAdded,
          [{ field = "comment"; before = ""; after = text }],
        );
        let now = Time.now();
        ignore NotificationLib.create(
          notifications,
          nextNotificationId,
          updated.assignedTo,
          #investigationCommentAdded,
          investigationId,
          "A new comment was added to investigation #" # investigationId.toText(),
          now,
        );
        true;
      };
    };
  };
};
