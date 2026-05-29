import List "mo:core/List";
import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import DeviationTypes "types/deviations";
import InvestigationTypes "types/investigations";
import CapaTypes "types/capa";
import AuditTypes "types/audit";
import NotificationTypes "types/notifications";
import EscalationTypes "types/escalation";
import Common "types/common";
import DeviationsApi "mixins/deviations-api";
import InvestigationsApi "mixins/investigations-api";
import CapaApi "mixins/capa-api";
import AuditApi "mixins/audit-api";
import ReportsApi "mixins/reports-api";
import NotificationsApi "mixins/notifications-api";
import EscalationApi "mixins/escalation-api";
import SlaApi "mixins/sla-api";
import ESignatureApi "mixins/esignature-api";
import Migration "migration";
(with migration = Migration.run) actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  // Domain state
  let deviations = List.empty<DeviationTypes.Deviation>();
  let investigations = List.empty<InvestigationTypes.Investigation>();
  let capas = List.empty<CapaTypes.Capa>();
  let auditLog = List.empty<AuditTypes.AuditEntry>();
  let notifications = List.empty<NotificationTypes.Notification>();
  let nextNotificationId = { var value : Nat = 0 };

  // Escalation state
  let escalationRules = Map.empty<Common.RecordId, EscalationTypes.EscalationRule>();
  let nextEscalationRuleId = { var value : Nat = 0 };

  // Mixin inclusions
  include DeviationsApi(deviations, auditLog);
  include InvestigationsApi(investigations, auditLog, notifications, nextNotificationId);
  include CapaApi(capas, auditLog);
  include AuditApi(auditLog);
  include ReportsApi(deviations, investigations, capas);
  include NotificationsApi(notifications, nextNotificationId, capas);
  include EscalationApi(escalationRules, nextEscalationRuleId, deviations, auditLog, notifications, nextNotificationId);
  include SlaApi(deviations, auditLog, notifications, nextNotificationId);
  include ESignatureApi(capas, deviations, auditLog, notifications, nextNotificationId);
};
