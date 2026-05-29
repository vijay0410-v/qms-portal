import List "mo:core/List";
import Time "mo:core/Time";
import DeviationTypes "../types/deviations";
import Common "../types/common";

module {
  public func createDeviation(
    deviations : List.List<DeviationTypes.Deviation>,
    caller : Common.UserId,
    args : DeviationTypes.CreateDeviationArgs,
  ) : DeviationTypes.Deviation {
    let id = deviations.size();
    let deviation : DeviationTypes.Deviation = {
      id;
      title = args.title;
      description = args.description;
      department = args.department;
      severity = args.severity;
      status = #draft;
      date = args.date;
      createdAt = Time.now();
      createdBy = caller;
      attachment = args.attachment;
      attachmentFilename = args.attachmentFilename;
      comments = [];
      slaDeadline = null;
      slaStatus = null;
      eSignature = null;
    };
    deviations.add(deviation);
    deviation;
  };

  public func getDeviation(
    deviations : List.List<DeviationTypes.Deviation>,
    id : Common.RecordId,
  ) : ?DeviationTypes.Deviation {
    deviations.find(func(d) { d.id == id });
  };

  public func listDeviations(
    deviations : List.List<DeviationTypes.Deviation>,
  ) : [DeviationTypes.Deviation] {
    deviations.toArray();
  };

  public func updateDeviationStatus(
    deviations : List.List<DeviationTypes.Deviation>,
    args : DeviationTypes.UpdateDeviationStatusArgs,
  ) : Bool {
    var found = false;
    deviations.mapInPlace(func(d) {
      if (d.id == args.id) {
        found := true;
        { d with status = args.status };
      } else {
        d;
      };
    });
    found;
  };

  public func addComment(
    deviations : List.List<DeviationTypes.Deviation>,
    deviationId : Common.RecordId,
    caller : Common.UserId,
    text : Text,
  ) : Bool {
    var found = false;
    deviations.mapInPlace(func(d) {
      if (d.id == deviationId) {
        found := true;
        let newComment : Common.Comment = {
          id = d.comments.size();
          text;
          createdBy = caller;
          createdAt = Time.now();
        };
        { d with comments = d.comments.concat([newComment]) };
      } else {
        d;
      };
    });
    found;
  };
};
