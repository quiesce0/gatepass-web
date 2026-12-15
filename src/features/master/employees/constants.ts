import type { EmployeeLevel, EmployeeListParams } from "./types";

export const EMPLOYEE_KEYS = {
  all: ["employees"] as const,
  list: (params: EmployeeListParams) => [...EMPLOYEE_KEYS.all, "list", params] as const,
  detail: (id: string) => [...EMPLOYEE_KEYS.all, "detail", id] as const,
  options: () => [...EMPLOYEE_KEYS.all, "options"] as const,
};

export const LEVEL_LABELS: Record<EmployeeLevel, string> = {
  STAFF: "Staff",
  SUPERVISOR: "Supervisor",
  MANAGER: "Manager",
};

export const EMPLOYEE_STATUS_OPTIONS = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
] as const;

export const EMPLOYEE_PAGE_SIZE = 25;

export const EMPLOYEE_TOAST = {
  created: { title: "Karyawan berhasil ditambahkan", type: "success" },
  updated: { title: "Karyawan berhasil diperbarui", type: "success" },
  error: (description: string) => ({
    title: "Gagal memproses karyawan",
    description,
    type: "error",
  }),
};
