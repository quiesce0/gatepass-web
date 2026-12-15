import * as v from "valibot";
import { ROLE_LABELS } from "./constants";
import type { RoleCode } from "./types";

const emailSchema = v.pipe(
  v.string(),
  v.trim(),
  v.union(
    [v.literal(""), v.pipe(v.string(), v.email(), v.maxLength(255))],
    "Format email tidak valid",
  ),
  v.transform((email) => email || null),
);

const roleSchema = v.picklist(Object.keys(ROLE_LABELS) as RoleCode[], "Role tidak valid");

const employeeIdSchema = v.pipe(
  v.string(),
  v.nonEmpty("Karyawan wajib dipilih"),
  v.uuid("Format ID karyawan tidak valid"),
);

export const createUserSchema = v.object({
  employee_id: employeeIdSchema,
  email: emailSchema,
  roles: v.array(roleSchema),
});

export const updateUserSchema = v.object({
  email: emailSchema,
  roles: v.array(roleSchema),
  is_active: v.boolean(),
});

export const userFormSchema = v.object({
  employee_id: v.string(),
  email: emailSchema,
  roles: v.array(roleSchema),
  is_active: v.boolean(),
});

export const userSearchSchema = v.object({
  page: v.fallback(v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))), undefined),
  q: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100))), undefined),
  department_id: v.fallback(v.optional(v.pipe(v.string(), v.uuid())), undefined),
  role: v.fallback(v.optional(roleSchema), undefined),
  status: v.fallback(v.optional(v.picklist(["active", "inactive"])), undefined),
});

export type CreateUserFormInput = v.InferInput<typeof createUserSchema>;
export type UpdateUserFormInput = v.InferInput<typeof updateUserSchema>;
export type UserFormInput = v.InferInput<typeof userFormSchema>;
