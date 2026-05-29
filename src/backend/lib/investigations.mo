import List "mo:core/List";
import Time "mo:core/Time";
import InvestigationTypes "../types/investigations";
import Common "../types/common";

module {
  public func createInvestigation(
    investigations : List.List<InvestigationTypes.Investigation>,
    caller : Common.UserId,
    args : InvestigationTypes.CreateInvestigationArgs,
  ) : InvestigationTypes.Investigation {
    let id = investigations.size();
    let investigation : InvestigationTypes.Investigation = {
      id;
      deviationId = args.deviationId;
      rootCause = args.rootCause;
      assignedTo = args.assignedTo;
      comments = [];
      createdAt = Time.now();
      createdBy = caller;
      attachment = args.attachment;
      attachmentFilename = args.attachmentFilename;
    };
    investigations.add(investigation);
    investigation;
  };

  public func getInvestigation(
    investigations : List.List<InvestigationTypes.Investigation>,
    id : Common.RecordId,
  ) : ?InvestigationTypes.Investigation {
    investigations.find(func(i) { i.id == id });
  };

  public func listInvestigations(
    investigations : List.List<InvestigationTypes.Investigation>,
  ) : [InvestigationTypes.Investigation] {
    investigations.toArray();
  };

  public func listByDeviation(
    investigations : List.List<InvestigationTypes.Investigation>,
    deviationId : Common.RecordId,
  ) : [InvestigationTypes.Investigation] {
    investigations.filter(func(i) { i.deviationId == deviationId }).toArray();
  };

  public func addComment(
    investigations : List.List<InvestigationTypes.Investigation>,
    investigationId : Common.RecordId,
    caller : Common.UserId,
    text : Text,
  ) : ?InvestigationTypes.Investigation {
    var result : ?InvestigationTypes.Investigation = null;
    investigations.mapInPlace(func(i) {
      if (i.id == investigationId) {
        let newComment : Common.Comment = {
          id = i.comments.size();
          text;
          createdBy = caller;
          createdAt = Time.now();
        };
        let updated : InvestigationTypes.Investigation = { i with comments = i.comments.concat([newComment]) };
        result := ?updated;
        updated;
      } else {
        i;
      };
    });
    result;
  };
};
