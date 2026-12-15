import * as v from "valibot";

export const departmentFormSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("Nama departemen wajib diisi"),
    v.maxLength(255, "Nama maksimal 255 karakter"),
  ),
  is_active: v.boolean(),
});

export const departmentSearchSchema = v.object({
  page: v.fallback(v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))), undefined),
  q: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100))), undefined),
  status: v.fallback(v.optional(v.picklist(["active", "inactive"])), undefined),
});

export type DepartmentFormInput = v.InferInput<typeof departmentFormSchema>;
