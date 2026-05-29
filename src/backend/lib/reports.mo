import List "mo:core/List";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import DeviationTypes "../types/deviations";
import InvestigationTypes "../types/investigations";
import CapaTypes "../types/capa";
import ReportTypes "../types/reports";

module {
  public func generateSummary(
    deviations : List.List<DeviationTypes.Deviation>,
    investigations : List.List<InvestigationTypes.Investigation>,
    capas : List.List<CapaTypes.Capa>,
  ) : ReportTypes.ReportSummary {
    var devsLow = 0;
    var devsMedium = 0;
    var devsImmediate = 0;
    var devsClosed = 0;
    deviations.forEach(func(d) {
      switch (d.severity) {
        case (#low) { devsLow += 1 };
        case (#medium) { devsMedium += 1 };
        case (#immediate) { devsImmediate += 1 };
      };
      switch (d.status) {
        case (#closed) { devsClosed += 1 };
        case (_) {};
      };
    });

    let investigationsOpen = investigations.size();

    var capasPending = 0;
    var capasClosed = 0;
    capas.forEach(func(c) {
      switch (c.status) {
        case (#completed) { capasClosed += 1 };
        case (_) { capasPending += 1 };
      };
    });

    {
      deviationsLow = devsLow;
      deviationsMedium = devsMedium;
      deviationsImmediate = devsImmediate;
      deviationsClosed = devsClosed;
      investigationsOpen;
      capasPending;
      capasClosed;
    };
  };

  // Nanoseconds per day (kept for potential future use)
  let _nsPerDay : Int = 86_400_000_000_000;
  let _nsPerMonth : Int = 2_592_000_000_000_000; // 30 * _nsPerDay

  /// Convert a nanosecond timestamp to a "YYYY-MM" label.
  /// Uses integer division to derive year and month from Unix epoch.
  func timestampToYearMonth(ts : Int) : Text {
    // seconds since epoch
    let secs = ts / 1_000_000_000;
    // Days since epoch
    let days = secs / 86_400;
    // Algorithm: civil date from days (proleptic Gregorian)
    let z = days + 719468;
    let era = (if (z >= 0) z else z - 146096) / 146097;
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let m = mp + (if (mp < 10) 3 else -9);
    let yearAdj = y + (if (m <= 2) 1 else 0);
    // Format as "YYYY-MM"
    let yText = yearAdj.toText();
    let mText = if (m < 10) "0" # m.toText() else m.toText();
    yText # "-" # mText;
  };

  /// Build the list of the last 12 "YYYY-MM" labels ending with the current month.
  func last12Months() : [Text] {
    let now = Time.now();
    let secs = now / 1_000_000_000;
    let days = secs / 86_400;
    let z = days + 719468;
    let era = (if (z >= 0) z else z - 146096) / 146097;
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let curM = mp + (if (mp < 10) 3 else -9);
    let curY = y + (if (curM <= 2) 1 else 0);

    var months : [Text] = [];
    var i = 11;
    while (i >= 0) {
      // offset i months back from current
      let totalMonths = curY * 12 + (curM - 1) - i;
      let yr = totalMonths / 12;
      let mo = totalMonths % 12 + 1;
      let mText = if (mo < 10) "0" # mo.toText() else mo.toText();
      months := months.concat([yr.toText() # "-" # mText]);
      i -= 1;
    };
    months;
  };

  /// Returns monthly deviation counts by severity for the last 12 months.
  public func getDeviationTrendsByMonth(
    deviations : List.List<DeviationTypes.Deviation>,
  ) : [ReportTypes.DeviationTrendMonth] {
    let months = last12Months();

    // Build a map: month -> { low, medium, immediate }
    let lowMap = Map.empty<Text, Nat>();
    let medMap = Map.empty<Text, Nat>();
    let immMap = Map.empty<Text, Nat>();

    // Initialize all 12 months to 0
    for (m in months.values()) {
      lowMap.add(m, 0);
      medMap.add(m, 0);
      immMap.add(m, 0);
    };

    deviations.forEach(func(d) {
      let monthKey = timestampToYearMonth(d.createdAt);
      switch (lowMap.get(monthKey)) {
        case null {}; // outside the 12-month window
        case (?_) {
          switch (d.severity) {
            case (#low) {
              let cur = switch (lowMap.get(monthKey)) { case (?v) v; case null 0 };
              lowMap.add(monthKey, cur + 1);
            };
            case (#medium) {
              let cur = switch (medMap.get(monthKey)) { case (?v) v; case null 0 };
              medMap.add(monthKey, cur + 1);
            };
            case (#immediate) {
              let cur = switch (immMap.get(monthKey)) { case (?v) v; case null 0 };
              immMap.add(monthKey, cur + 1);
            };
          };
        };
      };
    });

    months.map<Text, ReportTypes.DeviationTrendMonth>(func(m) {
      {
        month = m;
        low = switch (lowMap.get(m)) { case (?v) v; case null 0 };
        medium = switch (medMap.get(m)) { case (?v) v; case null 0 };
        immediate = switch (immMap.get(m)) { case (?v) v; case null 0 };
      }
    });
  };

  /// Returns monthly deviation counts per department for the last 12 months.
  public func getDepartmentTrendsByMonth(
    deviations : List.List<DeviationTypes.Deviation>,
  ) : [ReportTypes.DepartmentTrendMonth] {
    let months = last12Months();
    let monthSet = Map.empty<Text, Nat>(); // used as a set for O(log n) lookup
    for (m in months.values()) {
      monthSet.add(m, 0);
    };

    // Map key: "YYYY-MM|department" -> count
    let countMap = Map.empty<Text, Nat>();

    deviations.forEach(func(d) {
      let monthKey = timestampToYearMonth(d.createdAt);
      switch (monthSet.get(monthKey)) {
        case null {}; // outside window
        case (?_) {
          let key = monthKey # "|" # d.department;
          let cur = switch (countMap.get(key)) { case (?v) v; case null 0 };
          countMap.add(key, cur + 1);
        };
      };
    });

    // Flatten map entries into result rows
    let rows = List.empty<ReportTypes.DepartmentTrendMonth>();
    for ((key, cnt) in countMap.entries()) {
      let parts = key.split(#char '|');
      let partsArr = parts.toArray();
      if (partsArr.size() == 2) {
        rows.add({
          month = partsArr[0];
          department = partsArr[1];
          count = cnt;
        });
      };
    };
    rows.toArray();
  };

  /// Returns all deviations with flattened fields suitable for export.
  public func getFullDeviationReport(
    deviations : List.List<DeviationTypes.Deviation>,
  ) : [ReportTypes.DeviationReportRow] {
    deviations.map<DeviationTypes.Deviation, ReportTypes.DeviationReportRow>(func(d) {
      let severityText = switch (d.severity) {
        case (#low) "low";
        case (#medium) "medium";
        case (#immediate) "immediate";
      };
      let statusText = switch (d.status) {
        case (#draft) "draft";
        case (#submitted) "submitted";
        case (#inProgress) "inProgress";
        case (#closed) "closed";
      };
      {
        id = d.id;
        severity = severityText;
        department = d.department;
        status = statusText;
        createdBy = d.createdBy.toText();
        createdAt = d.createdAt;
      }
    }).toArray();
  };
};
