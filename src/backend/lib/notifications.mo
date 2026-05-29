import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import NotificationTypes "../types/notifications";

module {
  public type Notification = NotificationTypes.Notification;
  public type NotificationId = NotificationTypes.NotificationId;
  public type NotificationEventType = NotificationTypes.NotificationEventType;

  // 24 hours in nanoseconds
  let oneDayNs : Int = 86_400_000_000_000;

  /// Create a new notification and append it to the global list.
  public func create(
    notifications : List.List<Notification>,
    nextId : { var value : Nat },
    recipientId : CommonTypes.UserId,
    eventType : NotificationEventType,
    recordId : CommonTypes.RecordId,
    message : Text,
    now : CommonTypes.Timestamp,
  ) : Notification {
    let notification : Notification = {
      id = nextId.value;
      recipientId;
      eventType;
      recordId;
      message;
      timestamp = now;
      isRead = false;
    };
    nextId.value += 1;
    notifications.add(notification);
    notification;
  };

  /// Return all notifications for a given recipient, newest-first.
  public func listForRecipient(
    notifications : List.List<Notification>,
    recipientId : CommonTypes.UserId,
  ) : [Notification] {
    notifications
      .filter(func(n) { Principal.equal(n.recipientId, recipientId) })
      .reverse()
      .toArray();
  };

  /// Mark every notification for the given recipient as read by replacing entries.
  public func markAllRead(
    notifications : List.List<Notification>,
    recipientId : CommonTypes.UserId,
  ) : () {
    notifications.mapInPlace(func(n) {
      if (Principal.equal(n.recipientId, recipientId) and not n.isRead) {
        { n with isRead = true }
      } else {
        n
      }
    });
  };

  /// Count unread notifications for a given recipient.
  public func unreadCount(
    notifications : List.List<Notification>,
    recipientId : CommonTypes.UserId,
  ) : Nat {
    notifications.foldLeft<Nat, Notification>(
      0,
      func(acc, n) {
        if (Principal.equal(n.recipientId, recipientId) and not n.isRead) {
          acc + 1
        } else {
          acc
        }
      },
    )
  };

  /// Check whether a duplicate notification already exists within the 24-hour window.
  public func isDuplicate(
    notifications : List.List<Notification>,
    recipientId : CommonTypes.UserId,
    eventType : NotificationEventType,
    recordId : CommonTypes.RecordId,
    now : CommonTypes.Timestamp,
  ) : Bool {
    let cutoff = now - oneDayNs;
    switch (
      notifications.find(func(n) {
        Principal.equal(n.recipientId, recipientId) and
        n.eventType == eventType and
        n.recordId == recordId and
        n.timestamp >= cutoff
      })
    ) {
      case (?_) true;
      case null false;
    }
  };
};
