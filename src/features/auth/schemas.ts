import * as v from "valibot";

export const loginSchema = v.object({
  employee_number: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("NIK wajib diisi"),
    v.maxLength(16, "NIK maksimal 16 karakter"),
  ),
  password: v.pipe(
    v.string(),
    v.nonEmpty("Password wajib diisi"),
    v.minLength(8, "Password minimal 8 karakter"),
  ),
  remember_me: v.boolean(),
});

export const authSearchSchema = v.object({
  redirect: v.fallback(
    v.optional(
      v.pipe(
        v.string(),
        v.startsWith("/"),
        v.check((path) => !path.startsWith("//")),
      ),
    ),
    undefined,
  ),
  reason: v.fallback(v.optional(v.literal("unauthorized")), undefined),
});

export type LoginInput = v.InferInput<typeof loginSchema>;
