import List "mo:core/List";
import DeviationTypes "../types/deviations";
import AuditTypes "../types/audit";
import Common "../types/common";
import DeviationLib "../lib/deviations";
import AuditLib "../lib/audit";

mixin (
  deviations : List.List<DeviationTypes.Deviation>,
  auditLog : List.List<AuditTypes.AuditEntry>,
) {
  public shared ({ caller }) func createDeviation(
    args : DeviationTypes.CreateDeviationArgs,
  ) : async DeviationTypes.Deviation {
    let deviation = DeviationLib.createDeviation(deviations, caller, args);
    ignore AuditLib.appendEntry(auditLog, caller, #deviation, deviation.id, #created, []);
    deviation;
  };

  public query ({ caller }) func getDeviation(
    id : Common.RecordId,
  ) : async ?DeviationTypes.Deviation {
    DeviationLib.getDeviation(deviations, id);
  };

  public query ({ caller }) func listDeviations() : async [DeviationTypes.Deviation] {
    DeviationLib.listDeviations(deviations);
  };

  public shared ({ caller }) func updateDeviationStatus(
    args : DeviationTypes.UpdateDeviationStatusArgs,
  ) : async Bool {
    let ok = DeviationLib.updateDeviationStatus(deviations, args);
    if (ok) {
      let statusText = switch (args.status) {
        case (#draft) "draft";
        case (#submitted) "submitted";
        case (#inProgress) "inProgress";
        case (#closed) "closed";
      };
      ignore AuditLib.appendEntry(
        auditLog, caller, #deviation, args.id, #statusChanged,
        [{ field = "status"; before = ""; after = statusText }],
      );
    };
    ok;
  };

  public shared ({ caller }) func addCommentToDeviation(
    deviationId : Common.RecordId,
    text : Text,
  ) : async Bool {
    let ok = DeviationLib.addComment(deviations, deviationId, caller, text);
    if (ok) {
      ignore AuditLib.appendEntry(
        auditLog, caller, #deviation, deviationId, #commentAdded,
        [{ field = "comment"; before = ""; after = text }],
      );
    };
    ok;
  };
};
