import List "mo:core/List";
import Time "mo:core/Time";
import NotificationTypes "../types/notifications";
import NotificationLib "../lib/notifications";
import CapaTypes "../types/capa";

mixin (
  notifications : List.List<NotificationTypes.Notification>,
  nextNotificationId : { var value : Nat },
  capas : List.List<CapaTypes.Capa>,
) {
  // 3 days in nanoseconds
  let threeDaysNs : Int = 3 * 86_400_000_000_000;

  /// Returns all notifications for the authenticated caller, newest-first.
  public shared query ({ caller }) func getMyNotifications() : async [NotificationTypes.Notification] {
    NotificationLib.listForRecipient(notifications, caller)
  };

  /// Marks all of the caller's notifications as read (clears the unread badge).
  public shared ({ caller }) func markAllRead() : async () {
    NotificationLib.markAllRead(notifications, caller)
  };

  /// Returns the number of unread notifications for the authenticated caller.
  public shared query ({ caller }) func getUnreadCount() : async Nat {
    NotificationLib.unreadCount(notifications, caller)
  };

  /// Iterates all CAPAs and emits deadline-approaching / overdue notifications
  /// for responsible persons. Returns the number of notifications created.
  public shared ({ caller }) func checkCapaDeadlines() : async Nat {
    let now = Time.now();
    var created = 0;

    capas.forEach(func(capa) {
      switch (capa.status) {
        case (#completed) {};
        case _ {
          let recipientId = capa.responsiblePerson;
          let recordId = capa.id;

          if (capa.deadline < now) {
            // Overdue
            if (not NotificationLib.isDuplicate(notifications, recipientId, #capaOverdue, recordId, now)) {
              ignore NotificationLib.create(
                notifications,
                nextNotificationId,
                recipientId,
                #capaOverdue,
                recordId,
                "CAPA #" # recordId.toText() # " is overdue. Please take action immediately.",
                now,
              );
              created += 1;
            };
          } else if (capa.deadline - now <= threeDaysNs) {
            // Deadline within 3 days
            if (not NotificationLib.isDuplicate(notifications, recipientId, #capaDeadlineApproaching, recordId, now)) {
              ignore NotificationLib.create(
                notifications,
                nextNotificationId,
                recipientId,
                #capaDeadlineApproaching,
                recordId,
                "CAPA #" # recordId.toText() # " deadline is approaching in less than 3 days.",
                now,
              );
              created += 1;
            };
          };
        };
      };
    });

    created
  };
};
