import type { LoginAttemptReason, LoginAttemptSort, LoginAttemptStatus } from "./types";

export const ALL = "all";

export const LOGIN_ATTEMPT_PAGE_SIZE = 25;

export const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: ALL, label: "Semua status" },
  { value: "success" satisfies LoginAttemptStatus, label: "Berhasil" },
  { value: "failed" satisfies LoginAttemptStatus, label: "Gagal" },
];

export const FAILURE_REASON_LABELS: Record<LoginAttemptReason, string> = {
  invalid_credentials: "NIK / password salah",
  inactive_account: "Akun tidak aktif",
  user_not_found: "Akun tidak ditemukan",
};

export const FAILURE_REASON_OPTIONS: { value: string; label: string }[] = [
  { value: ALL, label: "Semua alasan" },
  ...(Object.entries(FAILURE_REASON_LABELS) as [LoginAttemptReason, string][]).map(
    ([value, label]) => ({ value, label }),
  ),
];

export const SORT_OPTIONS: { value: LoginAttemptSort; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "identifier_asc", label: "NIK A–Z" },
  { value: "identifier_desc", label: "NIK Z–A" },
];
