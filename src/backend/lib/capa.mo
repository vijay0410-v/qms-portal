import List "mo:core/List";
import Time "mo:core/Time";
import CapaTypes "../types/capa";
import Common "../types/common";

module {
  public func createCapa(
    capas : List.List<CapaTypes.Capa>,
    caller : Common.UserId,
    args : CapaTypes.CreateCapaArgs,
  ) : CapaTypes.Capa {
    let id = capas.size();
    let capa : CapaTypes.Capa = {
      id;
      deviationId = args.deviationId;
      actionPlan = args.actionPlan;
      responsiblePerson = args.responsiblePerson;
      deadline = args.deadline;
      status = args.status;
      createdAt = Time.now();
      createdBy = caller;
      attachment = args.attachment;
      attachmentFilename = args.attachmentFilename;
      eSignature = null;
    };
    capas.add(capa);
    capa;
  };

  public func getCapa(
    capas : List.List<CapaTypes.Capa>,
    id : Common.RecordId,
  ) : ?CapaTypes.Capa {
    capas.find(func(c) { c.id == id });
  };

  public func listCapas(
    capas : List.List<CapaTypes.Capa>,
  ) : [CapaTypes.Capa] {
    capas.toArray();
  };

  public func listByDeviation(
    capas : List.List<CapaTypes.Capa>,
    deviationId : Common.RecordId,
  ) : [CapaTypes.Capa] {
    capas.filter(func(c) { c.deviationId == deviationId }).toArray();
  };

  public func updateCapaStatus(
    capas : List.List<CapaTypes.Capa>,
    args : CapaTypes.UpdateCapaStatusArgs,
  ) : Bool {
    var found = false;
    capas.mapInPlace(func(c) {
      if (c.id == args.id) {
        found := true;
        { c with status = args.status };
      } else {
        c;
      };
    });
    found;
  };
};
