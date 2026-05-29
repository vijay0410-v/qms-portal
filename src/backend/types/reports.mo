module {
  public type ReportSummary = {
    deviationsLow : Nat;
    deviationsMedium : Nat;
    deviationsImmediate : Nat;
    deviationsClosed : Nat;
    investigationsOpen : Nat;
    capasPending : Nat;
    capasClosed : Nat;
  };

  // Monthly trend for deviations grouped by severity
  public type DeviationTrendMonth = {
    month : Text; // "YYYY-MM"
    low : Nat;
    medium : Nat;
    immediate : Nat;
  };

  // Monthly trend per department
  public type DepartmentTrendMonth = {
    month : Text; // "YYYY-MM"
    department : Text;
    count : Nat;
  };

  // Full deviation record for export
  public type DeviationReportRow = {
    id : Nat;
    severity : Text;
    department : Text;
    status : Text;
    createdBy : Text; // Principal as Text
    createdAt : Int;
  };
};
