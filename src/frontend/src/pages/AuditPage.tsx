import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useCallback, useState } from "react";
import { AuditRecordType } from "../backend.d";
import { useListAuditEntries } from "../hooks/useBackend";
import type { AuditEntry } from "../types";

// ── Helpers ────────────────────────────────────────────────────

function formatTimestamp(ts: bigint): string {
  // Backend returns nanoseconds; convert to ms
  const ms = Number(ts / 1_000_000n);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function toISOTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toISOString();
}

function truncatePrincipal(principal: string): string {
  if (principal.length <= 16) return principal;
  return `${principal.slice(0, 8)}…${principal.slice(-6)}`;
}

function todayFileSuffix(): string {
  return new Date().toISOString().slice(0, 10); // e.g. "2026-04-17"
}

type FilterType = AuditRecordType | "all";

const RECORD_TYPE_LABELS: Record<AuditRecordType, string> = {
  [AuditRecordType.deviation]: "Deviation",
  [AuditRecordType.investigation]: "Investigation",
  [AuditRecordType.capa]: "CAPA",
};

const RECORD_TYPE_COLORS: Record<AuditRecordType, string> = {
  [AuditRecordType.deviation]:
    "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20",
  [AuditRecordType.investigation]:
    "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary border border-primary/20",
  [AuditRecordType.capa]:
    "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent/15 text-accent-foreground border border-accent/25",
};

interface FieldChange {
  field: string;
  before: string;
  after: string;
}

// ── Export utilities ──────────────────────────────────────────

const EXPORT_COLS = [
  "ID",
  "Action",
  "Record Type",
  "Record ID",
  "Performed By",
  "Timestamp",
  "Details",
] as const;

function serializeChanges(changes: FieldChange[]): string {
  if (!changes.length) return "";
  return changes
    .map((c) => `${c.field}: ${c.before || "—"} → ${c.after || "—"}`)
    .join("; ");
}

function entriesAsRows(entries: AuditEntry[]): string[][] {
  return entries.map((e) => {
    const changes: FieldChange[] = Array.isArray(e.changes) ? e.changes : [];
    return [
      String(e.id),
      e.action,
      RECORD_TYPE_LABELS[e.recordType] ?? String(e.recordType),
      String(e.recordId),
      String(e.performedBy),
      toISOTimestamp(e.timestamp),
      serializeChanges(changes),
    ];
  });
}

function downloadCSV(entries: AuditEntry[]): void {
  const rows = [EXPORT_COLS as unknown as string[], ...entriesAsRows(entries)];
  const escapeCell = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escapeCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `audit-log-${todayFileSuffix()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function downloadPDF(entries: AuditEntry[]): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 10;
  const usableW = pageW - margin * 2;

  // Column widths (proportional, landscape A4 ≈ 297mm usable ~277mm)
  const colWidths = [18, 35, 28, 20, 48, 42, 80]; // sum ~271
  const totalW = colWidths.reduce((s, w) => s + w, 0);
  const scale = usableW / totalW;
  const scaledWidths = colWidths.map((w) => w * scale);

  const rowH = 7;
  const headerH = 8;
  let y = margin + 6;

  // Title
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("Audit Log Export", margin, y);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Generated: ${new Date().toISOString()}   Entries: ${entries.length}`,
    margin,
    y + 5,
  );
  y += 12;

  function drawHeader() {
    doc.setFillColor(240, 240, 245);
    doc.rect(margin, y, usableW, headerH, "F");
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    let x = margin + 1;
    for (let i = 0; i < EXPORT_COLS.length; i++) {
      doc.text(EXPORT_COLS[i], x, y + 5.5, { maxWidth: scaledWidths[i] - 1 });
      x += scaledWidths[i];
    }
    y += headerH;
    doc.setFont("helvetica", "normal");
  }

  drawHeader();

  const rows = entriesAsRows(entries);

  for (let ri = 0; ri < rows.length; ri++) {
    // Measure tallest cell to determine row height
    const row = rows[ri];
    let maxLines = 1;
    for (let ci = 0; ci < row.length; ci++) {
      const lines = doc.splitTextToSize(row[ci], scaledWidths[ci] - 1);
      if (lines.length > maxLines) maxLines = lines.length;
    }
    const thisRowH = Math.max(rowH, maxLines * 4 + 2);

    if (y + thisRowH > pageH - margin) {
      doc.addPage();
      y = margin;
      drawHeader();
    }

    // Alternating row background
    if (ri % 2 === 0) {
      doc.setFillColor(250, 250, 252);
      doc.rect(margin, y, usableW, thisRowH, "F");
    }

    doc.setFontSize(6.5);
    let x = margin + 1;
    for (let ci = 0; ci < row.length; ci++) {
      const lines = doc.splitTextToSize(row[ci], scaledWidths[ci] - 1);
      doc.text(lines, x, y + 4.5);
      x += scaledWidths[ci];
    }
    y += thisRowH;
  }

  // Border lines per row are skipped for cleanliness; bottom line
  doc.setDrawColor(200, 200, 210);
  doc.line(margin, y, margin + usableW, y);

  doc.save(`audit-log-${todayFileSuffix()}.pdf`);
}

// ── Sub-components ─────────────────────────────────────────────

function RecordTypeBadge({ type }: { type: AuditRecordType }) {
  const label = RECORD_TYPE_LABELS[type] ?? type;
  const className =
    RECORD_TYPE_COLORS[type] ??
    "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground border border-border";
  return <span className={className}>{label}</span>;
}

function ChangeTable({ changes }: { changes: FieldChange[] }) {
  if (changes.length === 0) {
    return (
      <p className="text-xs text-muted-foreground italic">
        No field-level details recorded.
      </p>
    );
  }
  return (
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr className="text-left text-muted-foreground border-b border-border">
          <th className="pb-1.5 pr-4 font-medium w-32">Field</th>
          <th className="pb-1.5 pr-4 font-medium w-1/2">Before</th>
          <th className="pb-1.5 font-medium w-1/2">After</th>
        </tr>
      </thead>
      <tbody>
        {changes.map((c, i) => (
          <tr
            key={`${c.field}-${i}`}
            className="border-b border-border/50 last:border-0"
          >
            <td className="py-1.5 pr-4 font-medium text-foreground capitalize">
              {c.field}
            </td>
            <td className="py-1.5 pr-4 text-muted-foreground break-all">
              {c.before ? (
                c.before
              ) : (
                <span className="italic opacity-50">—</span>
              )}
            </td>
            <td className="py-1.5 text-foreground break-all">
              {c.after ? c.after : <span className="italic opacity-50">—</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function AuditRow({ entry, index }: { entry: AuditEntry; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const changes: FieldChange[] = Array.isArray(entry.changes)
    ? entry.changes
    : [];

  return (
    <>
      <tr
        className="border-b border-border hover:bg-muted/30 transition-colors cursor-pointer"
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setExpanded((v) => !v);
        }}
        data-ocid={`audit.item.${index + 1}`}
      >
        <td className="px-4 py-3 w-6">
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label={expanded ? "Collapse row" : "Expand row"}
            tabIndex={-1}
          >
            {expanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </td>
        <td className="px-4 py-3 text-sm text-foreground whitespace-nowrap">
          {formatTimestamp(entry.timestamp)}
        </td>
        <td className="px-4 py-3 text-sm font-mono text-muted-foreground">
          <span title={String(entry.performedBy)}>
            {truncatePrincipal(String(entry.performedBy))}
          </span>
        </td>
        <td className="px-4 py-3">
          <RecordTypeBadge type={entry.recordType} />
        </td>
        <td className="px-4 py-3 text-sm text-foreground">{entry.action}</td>
        <td className="px-4 py-3 text-sm font-mono text-muted-foreground">
          <span
            className="truncate max-w-[120px] inline-block"
            title={String(entry.recordId)}
          >
            {String(entry.recordId).slice(0, 10)}…
          </span>
        </td>
      </tr>
      {expanded && (
        <tr
          className="border-b border-border bg-muted/20"
          data-ocid={`audit.item.${index + 1}.detail`}
        >
          <td />
          <td colSpan={5} className="px-4 py-3">
            <div className="rounded border border-border bg-card p-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Field Changes
              </p>
              <ChangeTable changes={changes} />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => `skel-row-${i}`).map((key) => (
        <tr key={key} className="border-b border-border">
          <td className="px-4 py-3">
            <Skeleton className="w-4 h-4" />
          </td>
          <td className="px-4 py-3">
            <Skeleton className="h-4 w-36" />
          </td>
          <td className="px-4 py-3">
            <Skeleton className="h-4 w-28" />
          </td>
          <td className="px-4 py-3">
            <Skeleton className="h-5 w-20 rounded" />
          </td>
          <td className="px-4 py-3">
            <Skeleton className="h-4 w-24" />
          </td>
          <td className="px-4 py-3">
            <Skeleton className="h-4 w-20" />
          </td>
        </tr>
      ))}
    </>
  );
}

// ── Page ───────────────────────────────────────────────────────

function useUrlSearchParam(key: string): [string, (val: string) => void] {
  const [value, setValue] = useState<string>(() => {
    return new URLSearchParams(window.location.search).get(key) ?? "";
  });

  const setParam = useCallback(
    (val: string) => {
      const params = new URLSearchParams(window.location.search);
      if (val) params.set(key, val);
      else params.delete(key);
      const newSearch = params.toString();
      history.replaceState(
        null,
        "",
        newSearch ? `?${newSearch}` : window.location.pathname,
      );
      setValue(val);
    },
    [key],
  );

  return [value, setParam];
}

export default function AuditPage() {
  const { data: rawEntries, isLoading, isError } = useListAuditEntries();
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [pdfExporting, setPdfExporting] = useState(false);
  const [xlsxExporting, setXlsxExporting] = useState(false);
  const [q, setQ] = useUrlSearchParam("q");

  const entries = (rawEntries ?? []) as AuditEntry[];

  // All QMS roles see all audit entries
  const roleFilteredEntries = entries;

  const typeFiltered =
    filterType === "all"
      ? roleFilteredEntries
      : roleFilteredEntries.filter((e) => e.recordType === filterType);

  const searched = q.trim()
    ? typeFiltered.filter((e) => {
        const term = q.trim().toLowerCase();
        const tsStr = formatTimestamp(e.timestamp).toLowerCase();
        return (
          String(e.performedBy).toLowerCase().includes(term) ||
          e.action.toLowerCase().includes(term) ||
          tsStr.includes(term) ||
          String(e.recordId).toLowerCase().includes(term)
        );
      })
    : typeFiltered;

  const sorted = [...searched].sort((a, b) =>
    Number(b.timestamp - a.timestamp),
  );

  const scopeLabel = "";
  const exportDisabled = isLoading || sorted.length === 0;

  function handleCSV() {
    downloadCSV(sorted);
  }

  async function handlePDF() {
    setPdfExporting(true);
    try {
      await downloadPDF(sorted);
    } finally {
      setPdfExporting(false);
    }
  }

  function handleExcel() {
    setXlsxExporting(true);
    import("xlsx")
      .then(({ utils, writeFile }) => {
        const rows = entriesAsRows(sorted);
        const sheetData = rows.map((row) => {
          const obj: Record<string, string> = {};
          EXPORT_COLS.forEach((col, i) => {
            obj[col] = row[i] ?? "";
          });
          return obj;
        });
        const ws = utils.json_to_sheet(sheetData);
        const wb = utils.book_new();
        utils.book_append_sheet(wb, ws, "Audit Log");
        writeFile(wb, `audit-log-${todayFileSuffix()}.xlsx`);
      })
      .finally(() => setXlsxExporting(false));
  }

  return (
    <div className="flex flex-col gap-6" data-ocid="audit.page">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-muted-foreground" />
          <h1 className="text-xl font-semibold text-foreground">
            Audit Log{scopeLabel}
          </h1>
          <Badge variant="secondary" className="text-xs">
            Read-only
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {sorted.length} {sorted.length === 1 ? "entry" : "entries"}
        </p>
      </div>

      {/* Free-text search bar */}
      <div className="flex items-center gap-2" data-ocid="audit.search_bar">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by user, action type, timestamp, or record ID…"
            className="w-full h-8 pl-8 pr-3 text-sm rounded border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-colors"
            data-ocid="audit.search_input"
          />
        </div>
        {q && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setQ("")}
            className="h-8 px-2 text-xs text-muted-foreground gap-1"
            data-ocid="audit.search_clear_button"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Record-type filter + export buttons */}
      <div
        className="flex items-center gap-3 pb-4 border-b border-border flex-wrap"
        data-ocid="audit.filter_bar"
      >
        <span className="text-sm text-muted-foreground shrink-0">
          Filter by record type:
        </span>
        <Select
          value={filterType}
          onValueChange={(v) => setFilterType(v as FilterType)}
        >
          <SelectTrigger
            className="w-48 h-8 text-sm"
            data-ocid="audit.record_type.select"
          >
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value={AuditRecordType.deviation}>Deviation</SelectItem>
            <SelectItem value={AuditRecordType.investigation}>
              Investigation
            </SelectItem>
            <SelectItem value={AuditRecordType.capa}>CAPA</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2 ml-auto">
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            disabled={exportDisabled}
            onClick={handleCSV}
            data-ocid="audit.export_csv.button"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            disabled={exportDisabled || pdfExporting}
            onClick={handlePDF}
            data-ocid="audit.export_pdf.button"
          >
            {pdfExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            {pdfExporting ? "Generating…" : "Export PDF"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs gap-1.5"
            disabled={exportDisabled || xlsxExporting}
            onClick={handleExcel}
            data-ocid="audit.export_excel.button"
          >
            {xlsxExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            {xlsxExporting ? "Generating…" : "Export Excel"}
          </Button>
        </div>
      </div>

      {/* Audit table */}
      <div
        className="rounded-md border border-border overflow-x-auto bg-card"
        data-ocid="audit.table"
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="w-6 px-4 py-2.5" />
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                Timestamp
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                User
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                Record Type
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Action
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                Record ID
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <SkeletonRows />}

            {isError && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                  data-ocid="audit.error_state"
                >
                  Failed to load audit log. Please try again later.
                </td>
              </tr>
            )}

            {!isLoading && !isError && sorted.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center"
                  data-ocid="audit.empty_state"
                >
                  {q.trim() ? (
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-6 h-6 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        No results for &ldquo;{q}&rdquo;
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No audit entries found
                      {filterType !== "all"
                        ? ` for ${RECORD_TYPE_LABELS[filterType as AuditRecordType]}`
                        : ""}
                      .
                    </p>
                  )}
                </td>
              </tr>
            )}

            {!isLoading &&
              !isError &&
              sorted.map((entry, i) => (
                <AuditRow key={entry.id.toString()} entry={entry} index={i} />
              ))}
          </tbody>
        </table>
      </div>

      {/* Immutability notice */}
      <p className="text-xs text-muted-foreground text-center pb-2">
        Audit log is immutable. All changes are recorded automatically and
        cannot be modified or deleted.
      </p>
    </div>
  );
}
