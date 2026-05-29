import List "mo:core/List";
import CapaTypes "../types/capa";
import AuditTypes "../types/audit";
import Common "../types/common";
import CapaLib "../lib/capa";
import AuditLib "../lib/audit";

mixin (
  capas : List.List<CapaTypes.Capa>,
  auditLog : List.List<AuditTypes.AuditEntry>,
) {
  public shared ({ caller }) func createCapa(
    args : CapaTypes.CreateCapaArgs,
  ) : async CapaTypes.Capa {
    let capa = CapaLib.createCapa(capas, caller, args);
    ignore AuditLib.appendEntry(auditLog, caller, #capa, capa.id, #created, []);
    capa;
  };

  public query ({ caller }) func getCapa(
    id : Common.RecordId,
  ) : async ?CapaTypes.Capa {
    CapaLib.getCapa(capas, id);
  };

  public query ({ caller }) func listCapas() : async [CapaTypes.Capa] {
    CapaLib.listCapas(capas);
  };

  public query ({ caller }) func listCapasByDeviation(
    deviationId : Common.RecordId,
  ) : async [CapaTypes.Capa] {
    CapaLib.listByDeviation(capas, deviationId);
  };

  public shared ({ caller }) func updateCapaStatus(
    args : CapaTypes.UpdateCapaStatusArgs,
  ) : async Bool {
    let ok = CapaLib.updateCapaStatus(capas, args);
    if (ok) {
      let statusText = switch (args.status) {
        case (#open) "open";
        case (#inProgress) "inProgress";
        case (#completed) "completed";
      };
      ignore AuditLib.appendEntry(
        auditLog, caller, #capa, args.id, #statusChanged,
        [{ field = "status"; before = ""; after = statusText }],
      );
    };
    ok;
  };
};
