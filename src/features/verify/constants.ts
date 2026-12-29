import type { VerifyStatus } from "./types";

export const VERIFY_STATUS: Record<VerifyStatus, { label: string; className: string }> = {
  APPROVED: { label: "Disetujui", className: "border-green-600 text-green-600" },
  PENDING: { label: "Belum disetujui", className: "border-amber-600 text-amber-600" },
  REJECTED: { label: "Ditolak", className: "border-destructive text-destructive" },
  CANCELLED: { label: "Dibatalkan", className: "border-destructive text-destructive" },
};

export const STAGE_LABELS = { DEPARTMENT: "Atasan", HR: "HR" } as const;
