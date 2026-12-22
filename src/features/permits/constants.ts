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
  "secondary" | "success" | "destructive" | "outline"
> = {
  PENDING: "secondary",
  APPROVED: "success",
  REJECTED: "destructive",
  CANCELLED: "outline",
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

export const APPROVAL_STATUS_DOT: Record<ApprovalStatus, string> = {
  APPROVED: "bg-emerald-500",
  PENDING: "bg-amber-500",
  REJECTED: "bg-destructive",
  WAITING: "bg-muted-foreground/40",
  SKIPPED: "bg-muted-foreground/40",
  CANCELLED: "bg-muted-foreground/40",
};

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
  error: (description: string) => ({
    title: "Gagal memproses izin",
    description,
    type: "error",
  }),
};

export const INVALID_CLASS =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";
