import List "mo:core/List";
import Time "mo:core/Time";
import CapaTypes "../types/capa";
import DeviationTypes "../types/deviations";
import AuditTypes "../types/audit";
import NotificationTypes "../types/notifications";
import Common "../types/common";
import ESignatureLib "../lib/esignature";
import AuditLib "../lib/audit";
import NotificationLib "../lib/notifications";

mixin (
  capas : List.List<CapaTypes.Capa>,
  deviations : List.List<DeviationTypes.Deviation>,
  auditLog : List.List<AuditTypes.AuditEntry>,
  notifications : List.List<NotificationTypes.Notification>,
  nextNotificationId : { var value : Nat },
) {
  public shared ({ caller }) func signCapa(
    id : Common.RecordId,
    note : ?Text,
  ) : async { #ok; #err : Text } {
    let now = Time.now();
    let result = ESignatureLib.signCapa(capas, caller, id, note, now);
    switch result {
      case (#ok) {
        ignore AuditLib.appendEntry(
          auditLog, caller, #capa, id, #updated,
          [{ field = "eSignature"; before = "none"; after = "signed" }],
        );
      };
      case (#err _) {};
    };
    result;
  };

  public shared ({ caller }) func revokeCapaESignature(
    id : Common.RecordId,
    reason : ?Text,
  ) : async { #ok; #err : Text } {
    let now = Time.now();
    let result = ESignatureLib.revokeCapaESignature(capas, caller, id, reason, now);
    switch result {
      case (#ok(signerPrincipal)) {
        ignore AuditLib.appendEntry(
          auditLog, caller, #capa, id, #updated,
          [{ field = "eSignature"; before = "signed"; after = "revoked" }],
        );
        ignore NotificationLib.create(
          notifications, nextNotificationId, signerPrincipal,
          #eSignatureRevoked { recordId = id; recordType = "capa"; revokedBy = caller },
          id,
          "Your e-signature on CAPA #" # id.toText() # " has been revoked by an admin.",
          now,
        );
        #ok;
      };
      case (#err msg) { #err msg };
    };
  };

  public shared ({ caller }) func signDeviation(
    id : Common.RecordId,
    note : ?Text,
  ) : async { #ok; #err : Text } {
    let now = Time.now();
    let result = ESignatureLib.signDeviation(deviations, caller, id, note, now);
    switch result {
      case (#ok) {
        ignore AuditLib.appendEntry(
          auditLog, caller, #deviation, id, #updated,
          [{ field = "eSignature"; before = "none"; after = "signed" }],
        );
      };
      case (#err _) {};
    };
    result;
  };

  public shared ({ caller }) func revokeDeviationESignature(
    id : Common.RecordId,
    reason : ?Text,
  ) : async { #ok; #err : Text } {
    let now = Time.now();
    let result = ESignatureLib.revokeDeviationESignature(deviations, caller, id, reason, now);
    switch result {
      case (#ok(signerPrincipal)) {
        ignore AuditLib.appendEntry(
          auditLog, caller, #deviation, id, #updated,
          [{ field = "eSignature"; before = "signed"; after = "revoked" }],
        );
        ignore NotificationLib.create(
          notifications, nextNotificationId, signerPrincipal,
          #eSignatureRevoked { recordId = id; recordType = "deviation"; revokedBy = caller },
          id,
          "Your e-signature on Deviation #" # id.toText() # " has been revoked by an admin.",
          now,
        );
        #ok;
      };
      case (#err msg) { #err msg };
    };
  };
};
