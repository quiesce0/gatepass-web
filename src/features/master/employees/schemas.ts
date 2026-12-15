import * as v from "valibot";
import { LEVEL_LABELS } from "./constants";
import type { EmployeeLevel } from "./types";

const levelSchema = v.picklist(Object.keys(LEVEL_LABELS) as EmployeeLevel[], "Level tidak valid");

export const employeeFormSchema = v.object({
  national_id: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("NIK wajib diisi"),
    v.maxLength(30, "NIK maksimal 30 karakter"),
  ),
  full_name: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("Nama wajib diisi"),
    v.maxLength(255, "Nama maksimal 255 karakter"),
  ),
  department_id: v.pipe(
    v.string(),
    v.nonEmpty("Departemen wajib dipilih"),
    v.uuid("Format ID departemen tidak valid"),
  ),
  level: levelSchema,
  approving_department_ids: v.array(v.pipe(v.string(), v.uuid())),
  is_active: v.boolean(),
});

export const employeeSearchSchema = v.object({
  page: v.fallback(v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))), undefined),
  q: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100))), undefined),
  department_id: v.fallback(v.optional(v.pipe(v.string(), v.uuid())), undefined),
  level: v.fallback(v.optional(levelSchema), undefined),
  status: v.fallback(v.optional(v.picklist(["active", "inactive"])), undefined),
});

export type EmployeeFormInput = v.InferInput<typeof employeeFormSchema>;
