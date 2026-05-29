import List "mo:core/List";
import Time "mo:core/Time";
import DeviationTypes "../types/deviations";
import AuditTypes "../types/audit";
import NotificationTypes "../types/notifications";
import Common "../types/common";
import AuditLib "../lib/audit";
import NotificationLib "../lib/notifications";

mixin (
  deviations : List.List<DeviationTypes.Deviation>,
  auditLog : List.List<AuditTypes.AuditEntry>,
  notifications : List.List<NotificationTypes.Notification>,
  nextNotificationId : { var value : Nat },
) {
  public shared ({ caller }) func setSlaDeadline(
    id : Common.RecordId,
    deadline : Int,
  ) : async { #ok; #err : Text } {
    let now = Time.now();
    var found = false;
    deviations.mapInPlace(
      func(d : DeviationTypes.Deviation) : DeviationTypes.Deviation {
        if (d.id == id) {
          found := true;
          let slaStatus : ?Text = if (now > deadline) {
            ?"overdue";
          } else if (deadline - now <= 86_400_000_000_000) {
            ?"approaching";
          } else {
            ?"onTrack";
          };
          { d with slaDeadline = ?deadline; slaStatus };
        } else { d };
      }
    );
    if (not found) { return #err "Deviation not found" };
    ignore AuditLib.appendEntry(
      auditLog, caller, #deviation, id, #updated,
      [{ field = "slaDeadline"; before = ""; after = deadline.toText() }],
    );
    #ok;
  };

  public shared ({ caller }) func checkSlaDeadlines() : async Nat {
    let now = Time.now();
    var created = 0;
    let oneDayNs : Int = 86_400_000_000_000;

    deviations.mapInPlace(
      func(d : DeviationTypes.Deviation) : DeviationTypes.Deviation {
        switch (d.slaDeadline) {
          case (null) { d };
          case (?deadline) {
            let remaining : Int = deadline - now;
            if (remaining < 0) {
              if (not NotificationLib.isDuplicate(
                notifications, d.createdBy,
                #slaBreached { deviationId = d.id; deadline }, d.id, now
              )) {
                ignore NotificationLib.create(
                  notifications, nextNotificationId, d.createdBy,
                  #slaBreached { deviationId = d.id; deadline },
                  d.id,
                  "SLA deadline breached for Deviation #" # d.id.toText(),
                  now,
                );
                created += 1;
              };
              { d with slaStatus = ?"overdue" };
            } else if (remaining <= oneDayNs) {
              if (not NotificationLib.isDuplicate(
                notifications, d.createdBy,
                #slaApproaching { deviationId = d.id; deadline }, d.id, now
              )) {
                ignore NotificationLib.create(
                  notifications, nextNotificationId, d.createdBy,
                  #slaApproaching { deviationId = d.id; deadline },
                  d.id,
                  "SLA deadline approaching for Deviation #" # d.id.toText() # " \u{2014} less than 24 hours remaining.",
                  now,
                );
                created += 1;
              };
              { d with slaStatus = ?"approaching" };
            } else {
              { d with slaStatus = ?"onTrack" };
            };
          };
        };
      }
    );
    created;
  };
};
