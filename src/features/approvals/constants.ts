import type { ApprovalAction } from "./types";

export const NOTE_MAX_LENGTH = 255;

export const SUCCESS_MESSAGES: Record<ApprovalAction, string> = {
  approve: "Izin disetujui",
  reject: "Izin ditolak",
};

export const PERMIT_TYPE_LABELS: Record<"GOODS" | "EMPLOYEE", string> = {
  GOODS: "Izin Keluar Barang",
  EMPLOYEE: "Izin Keluar Karyawan",
};

export const STAGE_LABELS: Record<"DEPARTMENT" | "HR", string> = {
  DEPARTMENT: "Atasan",
  HR: "HRD",
};

export const DECIDE_MESSAGES = {
  loading: "Memuat detail pengajuan izin...",
  invalidLinkTitle: "Link Tidak Berlaku",
  invalidLinkDescription: "Link persetujuan ini tidak berlaku, sudah kedaluwarsa, atau sudah digunakan.",
  completedDescription: "Keputusan Anda telah tercatat. Anda dapat menutup halaman ini.",
} as const;
