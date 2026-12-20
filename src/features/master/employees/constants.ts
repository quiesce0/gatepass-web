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

export const EMPLOYEE_IMPORT_SHEET_NAME = "Karyawan";
export const EMPLOYEE_IMPORT_MAX_ROWS = 500;
export const EMPLOYEE_IMPORT_TEMPLATE_FILE = "template-impor-karyawan.xlsx";
export const EMPLOYEE_IMPORT_HEADERS = [
  "NIK",
  "Nama lengkap",
  "Departemen",
  "Level",
  "NIK atasan",
] as const;
export const EMPLOYEE_IMPORT_TEXT_COLUMNS = [0, 4] as const;
export const EMPLOYEE_IMPORT_DEFAULT_LEVEL: EmployeeLevel = "STAFF";
