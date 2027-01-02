import { Document, Font, Page, Text, View } from "@react-pdf/renderer";
import { createTw } from "@react-pdf/tailwind";
import monaSansBold from "@/assets/fonts/MonaSans-Bold.ttf";
import monaSansRegular from "@/assets/fonts/MonaSans-Regular.ttf";
import { COMPANY, OWNERSHIP_LABELS, PERMIT_STATUS_LABELS } from "@/features/permits/constants";
import { formatPermitDateTime } from "@/features/permits/utils";
import type {
  ReportEmployeeRow,
  ReportExportKind,
  ReportOutstandingRow,
  ReportPermitRow,
  ReportSummary,
} from "../types";

Font.register({
  family: "Mona Sans",
  fonts: [
    { src: monaSansRegular, fontWeight: 400 },
    { src: monaSansBold, fontWeight: 700 },
  ],
});

Font.registerHyphenationCallback((word) => [word]);

const tw = createTw({
  fontFamily: {
    sans: ["Mona Sans"],
    mono: ["Courier"],
  },
  colors: {
    foreground: "#111827",
    muted: "#6b7280",
    border: "#e5e7eb",
    line: "#374151",
    background: "#ffffff",
    secondary: "#f3f4f6",
    danger: "#b91c1c",
  },
});

const KIND_TITLES: Record<ReportExportKind, string> = {
  permits: "LAPORAN DETAIL IZIN BARANG",
  "by-employee": "LAPORAN REKAP PER KARYAWAN",
  outstanding: "LAPORAN BARANG BELUM KEMBALI",
};

type Column<T> = {
  header: string;
  width: string;
  align?: "left" | "right" | "center";
  render: (row: T, index: number) => string;
};

export type ReportDocumentProps = {
  kind: ReportExportKind;
  rangeLabel: string;
  filterNote?: string;
  summary?: ReportSummary | null;
  permits?: ReportPermitRow[];
  employees?: ReportEmployeeRow[];
  outstanding?: ReportOutstandingRow[];
};

const SummaryStrip = ({ summary }: { summary: ReportSummary }) => {
  const items = [
    { label: "Total Izin", value: String(summary.total_permits) },
    { label: "Disetujui", value: String(summary.approved) },
    { label: "Ditolak / Batal", value: `${summary.rejected} / ${summary.cancelled}` },
    { label: "Menunggu", value: String(summary.pending) },
    { label: "Sudah Keluar", value: String(summary.out_count) },
    { label: "Belum Kembali", value: String(summary.outstanding_count) },
    { label: "Terlambat", value: String(summary.overdue_count) },
  ];

  return (
    <View style={tw("mb-[10pt] flex-row border border-line bg-secondary")}>
      {items.map((item, idx) => (
        <View
          key={item.label}
          style={[
            tw("flex-1 px-[6pt] py-[4pt]"),
            idx < items.length - 1 ? tw("border-r border-border") : {},
          ]}
        >
          <Text style={tw("text-[5.5pt] text-muted")}>{item.label}</Text>
          <Text style={tw("mt-[1pt] text-[8.5pt] font-bold text-foreground")}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
};

function PdfTable<T>({ rows, columns }: { rows: T[]; columns: Column<T>[] }) {
  if (rows.length === 0) {
    return (
      <View style={tw("border border-line px-[10pt] py-[18pt] items-center")}>
        <Text style={tw("text-[7.5pt] text-muted")}>Tidak ada data untuk filter ini.</Text>
      </View>
    );
  }

  return (
    <View style={tw("border-t border-l border-line")}>
      <View style={tw("flex-row bg-secondary border-b border-line")} fixed>
        {columns.map((col) => (
          <View
            key={col.header}
            style={[tw("border-r border-line px-[4pt] py-[4pt] justify-center"), { width: col.width }]}
          >
            <Text
              style={[
                tw("text-[6.2pt] font-bold text-foreground"),
                { textAlign: col.align ?? "left" },
              ]}
            >
              {col.header}
            </Text>
          </View>
        ))}
      </View>

      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={tw("flex-row border-b border-border")} wrap={false}>
          {columns.map((col) => (
            <View
              key={col.header}
              style={[
                tw("border-r border-line px-[4pt] py-[3.5pt] justify-center"),
                { width: col.width },
              ]}
            >
              <Text
                style={[tw("text-[6.2pt] text-foreground"), { textAlign: col.align ?? "left" }]}
              >
                {col.render(row, rowIndex)}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const formatItems = (items?: { item_name: string; qty: string }[]) => {
  if (!items || items.length === 0) return "-";

  return items.map((item) => `${item.item_name} (${item.qty})`).join(", ");
};

const PERMIT_COLUMNS: Column<ReportPermitRow>[] = [
  { header: "No", width: "3%", align: "center", render: (_r, i) => String(i + 1) },
  { header: "No. Izin", width: "11%", render: (r) => r.permit_no },
  { header: "Pemohon", width: "12%", render: (r) => r.requester?.full_name ?? "-" },
  { header: "Departemen", width: "9%", render: (r) => r.department?.name ?? "-" },
  { header: "Kategori", width: "9%", render: (r) => r.category?.name ?? "-" },
  { header: "Nama Barang", width: "20%", render: (r) => formatItems(r.items) },
  {
    header: "Kepemilikan",
    width: "8%",
    render: (r) => (r.ownership_status ? OWNERSHIP_LABELS[r.ownership_status] : "-"),
  },
  {
    header: "Keluar",
    width: "10%",
    render: (r) => (r.planned_out_at ? formatPermitDateTime(r.planned_out_at) : "-"),
  },
  {
    header: "Kembali",
    width: "10%",
    render: (r) => (r.planned_return_at ? formatPermitDateTime(r.planned_return_at) : "Tidak kembali"),
  },
  { header: "Status", width: "8%", align: "center", render: (r) => PERMIT_STATUS_LABELS[r.status] },
];

const EMPLOYEE_COLUMNS: Column<ReportEmployeeRow>[] = [
  { header: "No", width: "5%", align: "center", render: (_r, i) => String(i + 1) },
  { header: "NIK", width: "10%", render: (r) => r.employee_number },
  { header: "Nama Karyawan", width: "25%", render: (r) => r.full_name },
  { header: "Departemen", width: "16%", render: (r) => r.department_name ?? "-" },
  { header: "Total", width: "7%", align: "right", render: (r) => String(r.total_permits) },
  { header: "Setuju", width: "7%", align: "right", render: (r) => String(r.approved) },
  { header: "Tolak", width: "7%", align: "right", render: (r) => String(r.rejected) },
  { header: "Menunggu", width: "7%", align: "right", render: (r) => String(r.pending) },
  { header: "Belum Kembali", width: "8%", align: "right", render: (r) => String(r.outstanding_count) },
  { header: "Terlambat", width: "8%", align: "right", render: (r) => String(r.overdue_count) },
];

const OUTSTANDING_COLUMNS: Column<ReportOutstandingRow>[] = [
  { header: "No", width: "3%", align: "center", render: (_r, i) => String(i + 1) },
  { header: "No. Izin", width: "11%", render: (r) => r.permit_no },
  { header: "Pemohon", width: "13%", render: (r) => r.requester_name },
  { header: "Departemen", width: "9%", render: (r) => r.department_name ?? "-" },
  { header: "Kategori", width: "9%", render: (r) => r.category?.name ?? "-" },
  { header: "Nama Barang", width: "20%", render: (r) => formatItems(r.items) },
  { header: "Kepemilikan", width: "8%", render: (r) => OWNERSHIP_LABELS[r.ownership_status] },
  {
    header: "Keluar Aktual",
    width: "9%",
    render: (r) => (r.gate_out_at ? formatPermitDateTime(r.gate_out_at) : "-"),
  },
  {
    header: "Rencana Kembali",
    width: "9%",
    render: (r) => (r.planned_return_at ? formatPermitDateTime(r.planned_return_at) : "Tidak ditentukan"),
  },
  {
    header: "Status",
    width: "9%",
    align: "center",
    render: (r) => (r.is_overdue ? `Terlambat ${r.overdue_hours}j` : "Di luar"),
  },
];

export const ReportDocument = ({
  kind,
  rangeLabel,
  filterNote,
  summary,
  permits = [],
  employees = [],
  outstanding = [],
}: ReportDocumentProps) => {
  const printedAt = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={tw("font-sans p-[20pt] pb-[34pt] text-foreground")}>
        <View style={tw("mb-[10pt] border-b-[1.5pt] border-line pb-[6pt] flex-row justify-between items-end")}>
          <View>
            <Text style={tw("text-[10pt] font-bold tracking-wide text-foreground")}>
              {COMPANY.name}
            </Text>
            <Text style={tw("text-[7pt] text-muted")}>{COMPANY.department}</Text>
          </View>

          <View style={tw("items-end")}>
            <Text style={tw("text-[10pt] font-bold text-foreground")}>{KIND_TITLES[kind]}</Text>
            <Text style={tw("text-[6.8pt] text-muted")}>Periode: {rangeLabel}</Text>
            {filterNote ? (
              <Text style={tw("text-[6pt] text-muted")}>{filterNote}</Text>
            ) : null}
          </View>
        </View>

        {summary ? <SummaryStrip summary={summary} /> : null}

        {kind === "permits" && <PdfTable rows={permits} columns={PERMIT_COLUMNS} />}
        {kind === "by-employee" && <PdfTable rows={employees} columns={EMPLOYEE_COLUMNS} />}
        {kind === "outstanding" && <PdfTable rows={outstanding} columns={OUTSTANDING_COLUMNS} />}

        <View
          style={tw("absolute bottom-[14pt] left-[20pt] right-[20pt] flex-row justify-between border-t border-border pt-[4pt]")}
          fixed
        >
          <Text style={tw("text-[6pt] text-muted")}>Dicetak pada {printedAt}</Text>
          <Text
            style={tw("text-[6pt] text-muted")}
            render={({ pageNumber, totalPages }) => `Halaman ${pageNumber} dari ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
};
