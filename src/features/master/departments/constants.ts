import type { DepartmentListParams } from "./types";

export const DEPARTMENT_KEYS = {
  all: ["departments"] as const,
  list: (params: DepartmentListParams) => [...DEPARTMENT_KEYS.all, "list", params] as const,
};

export const DEPARTMENT_STATUS_OPTIONS = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
] as const;

export const DEPARTMENT_PAGE_SIZE = 25;

export const DEPARTMENT_TOAST = {
  created: { title: "Departemen berhasil ditambahkan", type: "success" },
  updated: { title: "Departemen berhasil diperbarui", type: "success" },
  error: (description: string) => ({
    title: "Gagal memproses departemen",
    description,
    type: "error",
  }),
};
