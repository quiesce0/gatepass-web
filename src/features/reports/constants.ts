import { OWNERSHIP_OPTIONS, PERMIT_STATUS_OPTIONS } from "@/features/permits/constants";
import type { ReportDateField, ReportGroupBy, ReportTab } from "./types";

export const ALL = "all";

export const REPORT_TABS: { value: ReportTab; label: string }[] = [
  { value: "summary", label: "Ringkasan" },
  { value: "outstanding", label: "Belum Kembali" },
];

export const REPORT_DATE_FIELD_OPTIONS: { value: ReportDateField; label: string }[] = [
  { value: "planned_out_at", label: "Tanggal keluar" },
  { value: "created_at", label: "Tanggal pengajuan" },
];

export const REPORT_GROUP_BY_OPTIONS: { value: ReportGroupBy; label: string }[] = [
  { value: "day", label: "Harian" },
  { value: "month", label: "Bulanan" },
  { value: "year", label: "Tahunan" },
];

export const REPORT_STATUS_OPTIONS = [
  { value: ALL, label: "Semua status" },
  ...PERMIT_STATUS_OPTIONS,
];

export const REPORT_OWNERSHIP_OPTIONS = [
  { value: ALL, label: "Semua kepemilikan" },
  ...OWNERSHIP_OPTIONS,
];
