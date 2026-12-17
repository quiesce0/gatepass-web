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

const passwordSchema = v.pipe(
  v.string(),
  v.minLength(8, "Password minimal 8 karakter"),
  v.regex(/[A-Za-z]/, "Password harus mengandung huruf"),
  v.regex(/\d/, "Password harus mengandung angka"),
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
  password: v.nullable(passwordSchema),
  roles: v.array(roleSchema),
  must_change_password: v.boolean(),
});

export const updateUserSchema = v.object({
  email: emailSchema,
  roles: v.array(roleSchema),
  is_active: v.boolean(),
  must_change_password: v.boolean(),
});

export const userSearchSchema = v.object({
  page: v.fallback(v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))), undefined),
  q: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100))), undefined),
  department_id: v.fallback(v.optional(v.pipe(v.string(), v.uuid())), undefined),
  role: v.fallback(v.optional(roleSchema), undefined),
  status: v.fallback(v.optional(v.picklist(["active", "inactive"])), undefined),
});

export const buildUserFormSchema = (isNew: boolean) =>
  v.pipe(
    v.object({
      employee_id: v.string(),
      email: emailSchema,
      password_mode: v.picklist(["auto", "manual"]),
      password: v.string(),
      must_change_password: v.boolean(),
      roles: v.array(roleSchema),
      is_active: v.boolean(),
    }),
    v.forward(
      v.partialCheck(
        [["employee_id"]],
        (input) => !isNew || input.employee_id !== "",
        "Karyawan wajib dipilih",
      ),
      ["employee_id"],
    ),
    v.forward(
      v.partialCheck(
        [["password_mode"], ["password"]],
        (input) => !isNew || input.password_mode !== "manual" || input.password.length >= 8,
        "Password minimal 8 karakter",
      ),
      ["password"],
    ),
    v.forward(
      v.partialCheck(
        [["password_mode"], ["password"]],
        (input) => !isNew || input.password_mode !== "manual" || /[A-Za-z]/.test(input.password),
        "Password harus mengandung huruf",
      ),
      ["password"],
    ),
    v.forward(
      v.partialCheck(
        [["password_mode"], ["password"]],
        (input) => !isNew || input.password_mode !== "manual" || /\d/.test(input.password),
        "Password harus mengandung angka",
      ),
      ["password"],
    ),
  );

export type CreateUserFormInput = v.InferInput<typeof createUserSchema>;
export type UpdateUserFormInput = v.InferInput<typeof updateUserSchema>;
export type UserFormInput = v.InferInput<ReturnType<typeof buildUserFormSchema>>;
