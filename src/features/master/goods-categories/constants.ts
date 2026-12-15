import type { GoodsCategoryListParams } from "./types";

export const GOODS_CATEGORY_KEYS = {
  all: ["goods-categories"] as const,
  list: (params: GoodsCategoryListParams) => [...GOODS_CATEGORY_KEYS.all, "list", params] as const,
};

export const GOODS_CATEGORY_STATUS_OPTIONS = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
] as const;

export const GOODS_CATEGORY_PAGE_SIZE = 25;

export const GOODS_CATEGORY_PRESET_COLORS = [
  "#EF4444",
  "#F97316",
  "#F59E0B",
  "#22C55E",
  "#14B8A6",
  "#3B82F6",
  "#6366F1",
  "#A855F7",
  "#EC4899",
  "#64748B",
] as const;

export const GOODS_CATEGORY_TOAST = {
  created: { title: "Kategori berhasil ditambahkan", type: "success" },
  updated: { title: "Kategori berhasil diperbarui", type: "success" },
  error: (description: string) => ({
    title: "Gagal memproses kategori",
    description,
    type: "error",
  }),
};
