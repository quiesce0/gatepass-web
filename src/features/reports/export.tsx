import { pdf } from "@react-pdf/renderer";
import * as XLSX from "xlsx";
import { OWNERSHIP_LABELS, PERMIT_STATUS_LABELS } from "@/features/permits/constants";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toast } from "@/lib/toast";
import { ReportDocument } from "./components/report-document";
import { downloadReportCsv, fetchAllPages, reportService, triggerDownload } from "./services";
import type {
  ReportEmployeeRow,
  ReportExportKind,
  ReportExportOptions,
  ReportOutstandingRow,
  ReportPermitRow,
  ReportSearch,
  ReportSummary,
} from "./types";

const KIND_SLUG: Record<ReportExportKind, string> = {
  permits: "izin-barang",
  "by-employee": "per-karyawan",
  outstanding: "belum-kembali",
};

const SHEET_NAME: Record<ReportExportKind, string> = {
  permits: "Detail Izin",
  "by-employee": "Per Karyawan",
  outstanding: "Belum Kembali",
};

const buildFilename = (search: ReportSearch, summary: ReportSummary | null, kind: ReportExportKind, ext: string) => {
  const from = (summary?.range.from ?? search.from ?? "awal").replaceAll("-", "");
  const to = (summary?.range.to ?? search.to ?? "akhir").replaceAll("-", "");

  return `laporan-${KIND_SLUG[kind]}-${from}-${to}.${ext}`;
};

const buildFilterNote = (search: ReportSearch, options: ReportExportOptions): string => {
  const parts: string[] = [];

  parts.push(
    search.date_field === "created_at" ? "Basis: Tanggal pengajuan" : "Basis: Tanggal keluar",
  );
  if (search.status) parts.push(`Status: ${PERMIT_STATUS_LABELS[search.status]}`);
  if (search.ownership_status) {
    parts.push(`Kepemilikan: ${OWNERSHIP_LABELS[search.ownership_status]}`);
  }
  if (search.q) parts.push(`Pencarian: "${search.q}"`);
  if (options.kind === "outstanding" && options.overdueOnly) {
    parts.push("Hanya yang terlambat");
  }

  return parts.join(" · ");
};

const autoWidth = (rows: Record<string, unknown>[]): XLSX.ColInfo[] => {
  if (rows.length === 0) return [];

  const keys = Object.keys(rows[0]);

  return keys.map((key) => {
    const maxLen = rows.reduce((max, row) => {
      const value = row[key] === null || row[key] === undefined ? "" : String(row[key]);
      return Math.max(max, value.length);
    }, key.length);

    return { wch: Math.min(Math.max(maxLen + 2, 10), 42) };
  });
};

const toPermitExcelRows = (rows: ReportPermitRow[]) =>
  rows.map((r) => ({
    "No. Izin": r.permit_no,
    Status: PERMIT_STATUS_LABELS[r.status],
    NIK: r.requester?.employee_number ?? "",
    Pemohon: r.requester?.full_name ?? "",
    Departemen: r.department?.name ?? "",
    Kategori: r.category?.name ?? "",
    Kepemilikan: r.ownership_status ? OWNERSHIP_LABELS[r.ownership_status] : "",
    "No. Pol": r.vehicle_plate_no ?? "",
    Driver: r.vehicle_driver ?? "",
    Keperluan: r.purpose,
    "Nama Barang": (r.items ?? []).map((i) => `${i.item_name} (${i.qty})`).join("; "),
    "Jumlah Item": r.items_count,
    "Rencana Keluar": r.planned_out_at ? formatPermitDateTime(r.planned_out_at) : "",
    "Rencana Kembali": r.planned_return_at ? formatPermitDateTime(r.planned_return_at) : "",
    "Keluar Aktual": r.gate_out_at ? formatPermitDateTime(r.gate_out_at) : "",
    "Kembali Aktual": r.gate_in_at ? formatPermitDateTime(r.gate_in_at) : "",
  }));

const toEmployeeExcelRows = (rows: ReportEmployeeRow[]) =>
  rows.map((r) => ({
    NIK: r.employee_number,
    "Nama Karyawan": r.full_name,
    Departemen: r.department_name ?? "",
    "Total Izin": r.total_permits,
    Disetujui: r.approved,
    Ditolak: r.rejected,
    Menunggu: r.pending,
    Dibatalkan: r.cancelled,
    "Sudah Keluar": r.out_count,
    "Belum Kembali": r.outstanding_count,
    Terlambat: r.overdue_count,
  }));

const toOutstandingExcelRows = (rows: ReportOutstandingRow[]) =>
  rows.map((r) => ({
    "No. Izin": r.permit_no,
    NIK: r.requester_number,
    Pemohon: r.requester_name,
    Departemen: r.department_name ?? "",
    Kategori: r.category?.name ?? "",
    Kepemilikan: OWNERSHIP_LABELS[r.ownership_status],
    "No. Pol": r.vehicle_plate_no ?? "",
    Keperluan: r.purpose,
    "Nama Barang": (r.items ?? []).map((i) => `${i.item_name} (${i.qty})`).join("; "),
    "Keluar Aktual": r.gate_out_at ? formatPermitDateTime(r.gate_out_at) : "",
    "Rencana Kembali": r.planned_return_at
      ? formatPermitDateTime(r.planned_return_at)
      : "Tidak ditentukan",
    Status: r.is_overdue ? "Terlambat" : "Di luar",
    "Terlambat (Jam)": r.overdue_hours,
  }));

const toSummaryExcelRows = (summary: ReportSummary) => [
  { Metrik: "Rentang Dari", Nilai: summary.range.from },
  { Metrik: "Rentang Sampai", Nilai: summary.range.to },
  { Metrik: "Total Izin", Nilai: summary.total_permits },
  { Metrik: "Disetujui", Nilai: summary.approved },
  { Metrik: "Ditolak", Nilai: summary.rejected },
  { Metrik: "Menunggu", Nilai: summary.pending },
  { Metrik: "Dibatalkan", Nilai: summary.cancelled },
  { Metrik: "Total Item Barang", Nilai: summary.total_items },
  { Metrik: "Sudah Keluar", Nilai: summary.out_count },
  { Metrik: "Sudah Kembali", Nilai: summary.returned_count },
  { Metrik: "Belum Kembali", Nilai: summary.outstanding_count },
  { Metrik: "Terlambat", Nilai: summary.overdue_count },
];

export const exportReport = async (search: ReportSearch, options: ReportExportOptions) => {
  const pdfTab = options.format === "pdf" ? window.open("", "_blank") : null;

  if (options.format === "pdf" && !pdfTab) {
    toast.add({
      title: "Izinkan pop-up untuk mencetak laporan.",
      type: "error",
    });
    return;
  }

  try {
    const effectiveSearch: ReportSearch = {
    ...search,
    page: undefined,
    overdue_only: options.kind === "outstanding" ? options.overdueOnly || undefined : undefined,
  };

  if (options.format === "csv") {
    await downloadReportCsv(options.kind, effectiveSearch);
    return;
  }

  const summary = await reportService.summary(effectiveSearch);
  const permits =
    options.kind === "permits"
      ? await fetchAllPages((page) => reportService.permits({ ...effectiveSearch, page }, 100))
      : [];
  const employees =
    options.kind === "by-employee"
      ? await fetchAllPages((page) => reportService.byEmployee({ ...effectiveSearch, page }, 100))
      : [];
  const outstanding =
    options.kind === "outstanding"
      ? await fetchAllPages((page) => reportService.outstanding({ ...effectiveSearch, page }, 100))
      : [];

  if (options.format === "xlsx") {
    const workbook = XLSX.utils.book_new();

    if (options.includeSummary) {
      const summaryRows = toSummaryExcelRows(summary);
      const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
      summarySheet["!cols"] = autoWidth(summaryRows);
      XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");
    }

    const dataRows =
      options.kind === "permits"
        ? toPermitExcelRows(permits)
        : options.kind === "by-employee"
          ? toEmployeeExcelRows(employees)
          : toOutstandingExcelRows(outstanding);

    const dataSheet = XLSX.utils.json_to_sheet(dataRows);
    dataSheet["!cols"] = autoWidth(dataRows);
    XLSX.utils.book_append_sheet(workbook, dataSheet, SHEET_NAME[options.kind]);

    const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    triggerDownload(blob, buildFilename(effectiveSearch, summary, options.kind, "xlsx"));
    return;
  }

  const rangeLabel = `${summary.range.from} s.d. ${summary.range.to}`;
  const blob = await pdf(
    <ReportDocument
      kind={options.kind}
      rangeLabel={rangeLabel}
      filterNote={buildFilterNote(effectiveSearch, options)}
      summary={options.includeSummary ? summary : null}
      permits={permits}
      employees={employees}
      outstanding={outstanding}
    />,
  ).toBlob();

  if (pdfTab) {
    pdfTab.location.href = URL.createObjectURL(blob);
  }
  } catch (error) {
    pdfTab?.close();
    throw error;
  }
};
