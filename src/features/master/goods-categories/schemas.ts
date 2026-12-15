import * as v from "valibot";

export const goodsCategoryFormSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("Nama kategori wajib diisi"),
    v.maxLength(100, "Nama maksimal 100 karakter"),
  ),
  description: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(255, "Deskripsi maksimal 255 karakter"),
    v.transform((description) => description || null),
  ),
  color: v.pipe(
    v.string(),
    v.trim(),
    // cromia menambahkan alpha (8 digit) hanya bila alpha < 1; kita hanya memakai 6 digit.
    v.transform((color) => color.slice(0, 7).toUpperCase()),
    v.regex(/^#[0-9A-F]{6}$/, "Warna tidak valid"),
  ),
  requires_vehicle: v.boolean(),
  is_active: v.boolean(),
});

export const goodsCategorySearchSchema = v.object({
  page: v.fallback(v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))), undefined),
  q: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100))), undefined),
  status: v.fallback(v.optional(v.picklist(["active", "inactive"])), undefined),
});

export type GoodsCategoryFormInput = v.InferInput<typeof goodsCategoryFormSchema>;
