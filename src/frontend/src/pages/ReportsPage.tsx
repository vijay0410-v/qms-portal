import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, FileText } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useGetDepartmentTrends,
  useGetDeviationTrends,
  useGetFullDeviationReport,
  useGetReportSummary,
} from "../hooks/useBackend";

// ─── Types ────────────────────────────────────────────────────

interface DeviationRow {
  id: string;
  severity: string;
  department: string;
  status: string;
  createdBy: string;
  createdAt: string;
}

// ─── Metric card ──────────────────────────────────────────────

interface MetricCardProps {
  label: string;
  value: number | string;
  ocid: string;
}

function MetricCard({ label, value, ocid }: MetricCardProps) {
  return (
    <div
      data-ocid={ocid}
      className="bg-card border border-border rounded p-5 flex flex-col gap-1"
    >
      <span className="text-2xl font-semibold text-foreground tabular-nums">
        {value}
      </span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

function MetricCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded p-5 flex flex-col gap-2">
      <Skeleton className="h-7 w-12" />
      <Skeleton className="h-4 w-32" />
    </div>
  );
}

// ─── Chart section wrapper ────────────────────────────────────

function ChartSection({
  title,
  ocid,
  isLoading,
  isEmpty,
  children,
}: {
  title: string;
  ocid: string;
  isLoading: boolean;
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  return (
    <section data-ocid={ocid} className="space-y-3">
      <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      <div className="bg-card border border-border rounded p-4">
        {isLoading ? (
          <div
            data-ocid={`${ocid}.loading_state`}
            className="flex items-center justify-center h-48"
          >
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
        ) : isEmpty ? (
          <div
            data-ocid={`${ocid}.empty_state`}
            className="flex items-center justify-center h-48 text-sm text-muted-foreground"
          >
            No data available yet
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

// ─── Export helpers ───────────────────────────────────────────

const CSV_HEADERS = [
  "ID",
  "Severity",
  "Department",
  "Status",
  "Created By",
  "Created At",
];

function buildTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

function exportCsv(rows: DeviationRow[]) {
  const header = CSV_HEADERS.join(",");
  const body = rows
    .map((r) =>
      [
        r.id,
        r.severity,
        r.department,
        r.status,
        `"${r.createdBy}"`,
        `"${r.createdAt}"`,
      ].join(","),
    )
    .join("\n");
  const blob = new Blob([`${header}\n${body}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `deviations_${buildTimestamp()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportExcel(rows: DeviationRow[]) {
  import("xlsx").then(({ utils, writeFile }) => {
    const sheetData = rows.map((r) => ({
      ID: r.id,
      Severity: r.severity,
      Department: r.department,
      Status: r.status,
      "Created By": r.createdBy,
      "Created At": r.createdAt,
    }));
    const ws = utils.json_to_sheet(sheetData);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "Deviations");
    const today = new Date().toISOString().slice(0, 10);
    writeFile(wb, `deviations-report-${today}.xlsx`);
  });
}

function exportPdf(rows: DeviationRow[]) {
  const ts = new Date().toLocaleString();
  const rowsHtml = rows
    .map(
      (r) =>
        `<tr><td>${r.id}</td><td>${r.severity}</td><td>${r.department}</td><td>${r.status}</td><td style="word-break:break-all;max-width:180px">${r.createdBy}</td><td>${r.createdAt}</td></tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Deviation Report</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 12px; padding: 24px; color: #111; }
    h1 { font-size: 18px; margin-bottom: 4px; }
    p.meta { color: #666; margin-bottom: 16px; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f3f4f6; text-align: left; padding: 6px 8px; border: 1px solid #d1d5db; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; }
    td { padding: 6px 8px; border: 1px solid #e5e7eb; vertical-align: top; }
    tr:nth-child(even) td { background: #f9fafb; }
    @media print { @page { margin: 1cm; } }
  </style>
</head>
<body>
  <h1>Deviation Report</h1>
  <p class="meta">Generated: ${ts} &nbsp;|&nbsp; ${rows.length} records</p>
  <table>
    <thead><tr>${CSV_HEADERS.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <script>window.onload=()=>{ window.print(); }<\/script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=900,height=700");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

// ─── Department bar pivot ─────────────────────────────────────

interface DeptBarPoint {
  month: string;
  [dept: string]: string | number;
}

function pivotDepartmentData(
  raw: { month: string; department: string; count: number }[],
): { pivoted: DeptBarPoint[]; departments: string[] } {
  const monthMap = new Map<string, DeptBarPoint>();
  const deptSet = new Set<string>();

  for (const row of raw) {
    deptSet.add(row.department);
    if (!monthMap.has(row.month)) {
      monthMap.set(row.month, { month: row.month });
    }
    const entry = monthMap.get(row.month)!;
    entry[row.department] = Number(entry[row.department] ?? 0) + row.count;
  }

  return {
    pivoted: Array.from(monthMap.values()),
    departments: Array.from(deptSet),
  };
}

// Stable colour cycle for bars — uses CSS custom property tokens
const BAR_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-primary)",
  "var(--color-accent)",
  "var(--color-destructive)",
];

// ─── Page ────────────────────────────────────────────────────

export default function ReportsPage() {
  const { data, isLoading, isError } = useGetReportSummary();
  const trendQuery = useGetDeviationTrends();
  const deptQuery = useGetDepartmentTrends();
  const reportQuery = useGetFullDeviationReport();

  const { pivoted: deptPivoted, departments } = pivotDepartmentData(
    deptQuery.data ?? [],
  );

  const reportRows: DeviationRow[] = reportQuery.data ?? [];

  if (isLoading) {
    return (
      <div data-ocid="reports.loading_state" className="p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Reports</h2>
        <section className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Deviations by Severity
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
          </div>
        </section>
        <section className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Investigations
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricCardSkeleton />
          </div>
        </section>
        <section className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            CAPA
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricCardSkeleton />
            <MetricCardSkeleton />
          </div>
        </section>
        <section className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Closed
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <MetricCardSkeleton />
          </div>
        </section>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        data-ocid="reports.error_state"
        className="p-6 flex flex-col items-center justify-center min-h-[200px] gap-3 text-center"
      >
        <p className="text-sm font-medium text-foreground">
          Unable to load report data
        </p>
        <p className="text-sm text-muted-foreground">
          Please try refreshing the page.
        </p>
      </div>
    );
  }

  return (
    <div data-ocid="reports.page" className="p-6 space-y-6 max-w-4xl">
      <h2 className="text-lg font-semibold text-foreground">Reports</h2>

      {/* ── Metric cards ── */}
      <section data-ocid="reports.deviations_section" className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Deviations by Severity
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <MetricCard
            ocid="reports.deviations_low_card"
            label="Low Severity"
            value={Number(data.deviationsLow)}
          />
          <MetricCard
            ocid="reports.deviations_medium_card"
            label="Medium Severity"
            value={Number(data.deviationsMedium)}
          />
          <MetricCard
            ocid="reports.deviations_immediate_card"
            label="Immediate Severity"
            value={Number(data.deviationsImmediate)}
          />
        </div>
      </section>

      <section data-ocid="reports.investigations_section" className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Investigations
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <MetricCard
            ocid="reports.investigations_open_card"
            label="Open Investigations"
            value={Number(data.investigationsOpen)}
          />
        </div>
      </section>

      <section data-ocid="reports.capa_section" className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          CAPA
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <MetricCard
            ocid="reports.capas_pending_card"
            label="Pending CAPAs"
            value={Number(data.capasPending)}
          />
          <MetricCard
            ocid="reports.capas_closed_card"
            label="Completed CAPAs"
            value={Number(data.capasClosed)}
          />
        </div>
      </section>

      <section data-ocid="reports.closed_section" className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Closed
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <MetricCard
            ocid="reports.deviations_closed_card"
            label="Closed Deviations"
            value={Number(data.deviationsClosed)}
          />
        </div>
      </section>

      {/* ── Monthly severity trend (Line) ── */}
      <ChartSection
        title="Monthly Deviation Trend by Severity"
        ocid="reports.severity_trend_chart"
        isLoading={trendQuery.isLoading}
        isEmpty={!trendQuery.data || trendQuery.data.length === 0}
      >
        <ResponsiveContainer width="100%" height={280}>
          <LineChart
            data={trendQuery.data}
            margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: "6px",
                fontSize: "12px",
              }}
            />
            <Legend
              iconSize={10}
              wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
            />
            <Line
              type="monotone"
              dataKey="low"
              name="Low"
              stroke="var(--color-chart-3)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="medium"
              name="Medium"
              stroke="var(--color-chart-4)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="immediate"
              name="Immediate"
              stroke="var(--color-chart-2)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartSection>

      {/* ── Monthly department trend (Bar) ── */}
      <ChartSection
        title="Monthly Deviation Count by Department"
        ocid="reports.department_trend_chart"
        isLoading={deptQuery.isLoading}
        isEmpty={deptPivoted.length === 0}
      >
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={deptPivoted}
            margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--color-card)",
                border: "1px solid var(--color-border)",
                borderRadius: "6px",
                fontSize: "12px",
              }}
            />
            <Legend
              iconSize={10}
              wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
            />
            {departments.map((dept, idx) => (
              <Bar
                key={dept}
                dataKey={dept}
                stackId="a"
                fill={BAR_COLORS[idx % BAR_COLORS.length]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartSection>

      {/* ── Export actions ── */}
      <section data-ocid="reports.export_section" className="space-y-3">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Export Full Deviation List
        </h3>

        {reportQuery.isLoading ? (
          <div data-ocid="reports.export.loading_state" className="flex gap-2">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-32" />
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button
              data-ocid="reports.export_csv_button"
              variant="outline"
              size="sm"
              disabled={reportRows.length === 0}
              onClick={() => exportCsv(reportRows)}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Button
              data-ocid="reports.export_pdf_button"
              variant="outline"
              size="sm"
              disabled={reportRows.length === 0}
              onClick={() => exportPdf(reportRows)}
              className="gap-1.5"
            >
              <FileText className="h-3.5 w-3.5" />
              Export PDF
            </Button>
            <Button
              data-ocid="reports.export_excel_button"
              variant="outline"
              size="sm"
              disabled={reportRows.length === 0}
              onClick={() => exportExcel(reportRows)}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              Export Excel
            </Button>
            {reportRows.length === 0 && (
              <p
                data-ocid="reports.export.empty_state"
                className="text-xs text-muted-foreground self-center"
              >
                No deviations to export
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
