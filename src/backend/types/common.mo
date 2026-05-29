module {
  public type Timestamp = Int;
  public type RecordId = Nat;
  public type UserId = Principal;

  public type Comment = {
    id : Nat;
    text : Text;
    createdBy : Principal;
    createdAt : Timestamp;
  };
};
