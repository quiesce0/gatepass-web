import * as v from "valibot";
import { LEVEL_LABELS } from "./constants";
import type { EmployeeLevel } from "./types";
import { MAX_APPROVERS } from "./utils";

const levelSchema = v.picklist(Object.keys(LEVEL_LABELS) as EmployeeLevel[], "Level tidak valid");

export const employeeFormSchema = v.pipe(
  v.object({
    employee_number: v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty("NIK wajib diisi"),
      v.maxLength(30, "NIK maksimal 30 karakter"),
    ),
    full_name: v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty("Nama wajib diisi"),
      v.maxLength(100, "Nama maksimal 100 karakter"),
    ),
    department_id: v.pipe(
      v.string(),
      v.nonEmpty("Departemen wajib dipilih"),
      v.uuid("Format ID departemen tidak valid"),
    ),
    level: levelSchema,
    self_approve: v.boolean(),
    approver_ids: v.pipe(
      v.array(v.pipe(v.string(), v.uuid())),
      v.maxLength(MAX_APPROVERS, `Maksimal ${MAX_APPROVERS} atasan`),
    ),
    is_active: v.boolean(),
  }),
  v.forward(
    v.partialCheck(
      [["level"], ["self_approve"]],
      (input) => !input.self_approve || input.level === "SUPERVISOR",
      "Persetujuan sendiri hanya untuk Supervisor",
    ),
    ["self_approve"],
  ),
  v.forward(
    v.partialCheck(
      [["self_approve"], ["approver_ids"]],
      (input) => !input.self_approve || input.approver_ids.length === 0,
      "Persetujuan sendiri tidak dapat digabung dengan atasan",
    ),
    ["self_approve"],
  ),
);

export const employeeSearchSchema = v.object({
  page: v.fallback(v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))), undefined),
  q: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100))), undefined),
  department_id: v.fallback(v.optional(v.pipe(v.string(), v.uuid())), undefined),
  level: v.fallback(v.optional(levelSchema), undefined),
  status: v.fallback(v.optional(v.picklist(["active", "inactive"])), undefined),
  without_approver: v.fallback(v.optional(v.literal(true)), undefined),
});

export type EmployeeFormInput = v.InferInput<typeof employeeFormSchema>;
