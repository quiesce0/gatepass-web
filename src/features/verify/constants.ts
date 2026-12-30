import type { VerifyStatus } from "./types";

export const VERIFY_STATUS: Record<VerifyStatus, { label: string; className: string }> = {
  APPROVED: { label: "Disetujui", className: "border-green-600 text-green-600" },
  PENDING: { label: "Belum disetujui", className: "border-amber-600 text-amber-600" },
  REJECTED: { label: "Ditolak", className: "border-destructive text-destructive" },
  CANCELLED: { label: "Dibatalkan", className: "border-destructive text-destructive" },
};

export const STAGE_LABELS = { DEPARTMENT: "Atasan", HR: "HR" } as const;

export const COMPANY = { name: "PT. FOODEX INTI INGREDIENTS", department: "HRD Department" };

export const OWNERSHIP_OPTIONS = [
  { value: "BORROWED", label: "Dipinjam" },
  { value: "PERSONAL", label: "Dimiliki untuk pribadi" },
  { value: "COOPERATIVE", label: "Dibeli koperasi" },
];

export const PERMIT_NOTES = [
  "Harus seizin level Manager.",
  "Harus sesuai quantity surat jalan; pengeluaran barang dilarang parsial.",
  "Barang pribadi pada saat masuk dilaporkan terlebih dahulu di bagian security.",
];
