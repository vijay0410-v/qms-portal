module {
  type UserId = Principal;
  type Timestamp = Int;
  type QmsRole = { #minor; #major; #critical };
  type RoleChangeRecord = {
    userId : UserId;
    oldRole : ?QmsRole;
    newRole : QmsRole;
    changedBy : UserId;
    changedAt : Timestamp;
  };
  type UserApprovalStatus = { #pending; #approved; #rejected };
  type UserApprovalRecord = {
    userId : UserId;
    requestedAt : Timestamp;
    status : UserApprovalStatus;
    approvedBy : ?UserId;
    approvedAt : ?Timestamp;
    assignedRole : ?QmsRole;
  };

  // mo:core/Map internal structure
  type MapData<K, V> = { var count : Nat; kvs : [var ?(K, V)] };
  type MapLeaf<K, V> = { data : MapData<K, V> };
  type MapInternal<K, V> = { children : [var ?MapNode<K, V>]; data : MapData<K, V> };
  type MapNode<K, V> = { #internal : MapInternal<K, V>; #leaf : MapLeaf<K, V> };
  type CoreMap<K, V> = { var root : MapNode<K, V>; var size : Nat };

  // mo:core/List — block-based shape (actual stable representation)
  type OldList<T> = {
    var blockIndex : Nat;
    var blocks : [var [var ?T]];
    var elementIndex : Nat;
  };

  public type OldActor = {
    qmsRoles : {
      roles : CoreMap<UserId, QmsRole>;
      roleHistory : OldList<RoleChangeRecord>;
    };
    approvalState : {
      records : OldList<UserApprovalRecord>;
    };
    adminPrincipal : { var value : ?UserId };
  };

  public type NewActor = {};

  public func run(_old : OldActor) : NewActor { {} };
};
