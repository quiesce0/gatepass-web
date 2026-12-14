import type { RoleCode, UserListParams } from "./types";

export const USER_KEYS = {
  all: ["users"] as const,
  list: (params: UserListParams) => [...USER_KEYS.all, "list", params] as const,
  detail: (id: string) => [...USER_KEYS.all, "detail", id] as const,
  options: () => [...USER_KEYS.all, "options"] as const,
};

export const ROLE_LABELS: Record<RoleCode, string> = {
  admin: "Administrator",
  hr: "Personalia",
  security: "Security",
  employee: "Karyawan",
};

export const USER_STATUS_OPTIONS = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
] as const;

export const USER_PAGE_SIZE = 25;

export const USER_TOAST = {
  created: { title: "Akun berhasil dibuat", type: "success" },
  updated: { title: "Akun berhasil diperbarui", type: "success" },
  deactivated: { title: "Akun dinonaktifkan", type: "success" },
  passwordReset: { title: "Password berhasil direset", type: "success" },
  error: (description: string) => ({ title: "Gagal memproses akun", description, type: "error" }),
};
