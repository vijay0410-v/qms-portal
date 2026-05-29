import List "mo:core/List";
import DeviationTypes "../types/deviations";
import InvestigationTypes "../types/investigations";
import CapaTypes "../types/capa";
import ReportTypes "../types/reports";
import ReportLib "../lib/reports";

mixin (
  deviations : List.List<DeviationTypes.Deviation>,
  investigations : List.List<InvestigationTypes.Investigation>,
  capas : List.List<CapaTypes.Capa>,
) {
  public query ({ caller }) func getReportSummary() : async ReportTypes.ReportSummary {
    ReportLib.generateSummary(deviations, investigations, capas);
  };

  public query ({ caller }) func getDeviationTrendsByMonth() : async [ReportTypes.DeviationTrendMonth] {
    ReportLib.getDeviationTrendsByMonth(deviations);
  };

  public query ({ caller }) func getDepartmentTrendsByMonth() : async [ReportTypes.DepartmentTrendMonth] {
    ReportLib.getDepartmentTrendsByMonth(deviations);
  };

  public query ({ caller }) func getFullDeviationReport() : async [ReportTypes.DeviationReportRow] {
    ReportLib.getFullDeviationReport(deviations);
  };
};
