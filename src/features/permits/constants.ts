import { Cancel01Icon, Clock01Icon, MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type {
  ApprovalStage,
  ApprovalStatus,
  OwnershipStatus,
  PermitListParams,
  PermitStatus,
} from "./types";

export const PERMIT_KEYS = {
  all: ["permits"] as const,
  lists: () => [...PERMIT_KEYS.all, "list"] as const,
  list: (params: PermitListParams) => [...PERMIT_KEYS.lists(), params] as const,
  detail: (id: string) => [...PERMIT_KEYS.all, "detail", id] as const,
  goodsOptions: () => [...PERMIT_KEYS.all, "goods-options"] as const,
  approvalFlow: (requesterId: string) =>
    [...PERMIT_KEYS.all, "approval-flow", requesterId] as const,
};

export const PERMIT_PAGE_SIZE = 25;

export const PERMIT_STATUS_LABELS: Record<PermitStatus, string> = {
  PENDING: "Menunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
};

export const PERMIT_STATUS_OPTIONS = (
  Object.entries(PERMIT_STATUS_LABELS) as [PermitStatus, string][]
).map(([value, label]) => ({
  value,
  label,
}));

export const PERMIT_STATUS_BADGE: Record<
  PermitStatus,
  "secondary" | "success" | "warning" | "destructive"
> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "destructive",
  CANCELLED: "secondary",
};

export const APPROVAL_STAGE_LABELS: Record<ApprovalStage, string> = {
  DEPARTMENT: "Atasan",
  HR: "Personalia (HR)",
};

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  WAITING: "Menunggu giliran",
  PENDING: "Menunggu persetujuan",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  SKIPPED: "Dilewati",
  CANCELLED: "Dibatalkan",
};

export const APPROVAL_STATUS_BADGE: Record<
  ApprovalStatus,
  "secondary" | "success" | "warning" | "destructive"
> = {
  WAITING: "secondary",
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "destructive",
  SKIPPED: "secondary",
  CANCELLED: "secondary",
};

export const APPROVAL_STATUS_DOT: Record<ApprovalStatus, string> = {
  APPROVED: "bg-emerald-500",
  PENDING: "bg-amber-500",
  REJECTED: "bg-destructive",
  WAITING: "bg-muted-foreground/40",
  SKIPPED: "bg-muted-foreground/40",
  CANCELLED: "bg-muted-foreground/40",
};

export const APPROVAL_STEP_ICON: Record<ApprovalStatus, IconSvgElement> = {
  WAITING: Clock01Icon,
  PENDING: Clock01Icon,
  APPROVED: Tick02Icon,
  REJECTED: Cancel01Icon,
  SKIPPED: MinusSignIcon,
  CANCELLED: MinusSignIcon,
};

export const APPROVAL_STEP_ICON_CLASS: Record<ApprovalStatus, string> = {
  WAITING: "border-border bg-muted text-muted-foreground",
  PENDING: "border-warning/30 bg-warning/10 text-warning",
  APPROVED: "border-success/30 bg-success/10 text-success",
  REJECTED: "border-destructive/30 bg-destructive/10 text-destructive",
  SKIPPED: "border-border bg-muted text-muted-foreground",
  CANCELLED: "border-border bg-muted text-muted-foreground",
};

export const APPROVAL_STEP_LINE_CLASS: Record<ApprovalStatus, string> = {
  WAITING: "bg-border",
  PENDING: "bg-warning/40",
  APPROVED: "bg-success/40",
  REJECTED: "bg-destructive/40",
  SKIPPED: "bg-border",
  CANCELLED: "bg-border",
};

export const APPROVAL_EMPTY_TITLE = "Belum ada alur persetujuan";
export const APPROVAL_EMPTY_DESCRIPTION = "Informasi persetujuan belum tersedia.";

export const APPROVAL_SKIPPED_DESCRIPTION = "Tahap persetujuan ini dilewati.";

export const APPROVAL_NO_APPROVER_DESCRIPTION =
  "Tidak ada atasan yang ditentukan. Persetujuan hanya dapat diselesaikan melalui override admin.";

export const APPROVAL_OVERRIDE_LABEL = "Override admin";

export const APPROVAL_ALTERNATIVE_APPROVER_LABEL = "Salah satu approver dapat menyetujui";

export const OWNERSHIP_OPTIONS: { value: OwnershipStatus; label: string }[] = [
  { value: "NONE", label: "Tidak ada" },
  { value: "BORROWED", label: "Dipinjam" },
  { value: "PERSONAL", label: "Dimiliki pribadi" },
  { value: "COOPERATIVE", label: "Dibeli koperasi" },
];

export const OWNERSHIP_LABELS = Object.fromEntries(
  OWNERSHIP_OPTIONS.map(({ value, label }) => [value, label]),
) as Record<OwnershipStatus, string>;

export const MAX_ITEM_ROWS = 20;

export const PHOTO_MAX_COUNT = 5;
export const PHOTO_MAX_SIZE_MB = 5;
export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

export const TIME_24H_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const PERMIT_TOAST = {
  submitted: {
    title: "Izin berhasil diajukan",
    type: "success",
  },
  cancelled: {
    title: "Izin dibatalkan",
    type: "success",
  },
  emailResent: {
    title: "Email approval dikirim ulang",
    type: "success",
  },
  error: (description: string) => ({
    title: "Gagal memproses izin",
    description,
    type: "error",
  }),
};

export const COMPANY = { name: "PT. FOODEX INTI INGREDIENTS", department: "HRD Department" };

export const PERMIT_NOTES = [
  "Harus seizin level Manager.",
  "Harus sesuai quantity surat jalan; pengeluaran barang dilarang parsial.",
  "Barang pribadi pada saat masuk dilaporkan terlebih dahulu di bagian security.",
];
