import * as v from "valibot";

export const loginSchema = v.object({
  email: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("Email wajib diisi"),
    v.email("Format email tidak valid"),
  ),
  password: v.pipe(
    v.string(),
    v.nonEmpty("Password wajib diisi"),
    v.minLength(6, "Password minimal 6 karakter"),
  ),
  rememberMe: v.boolean(),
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
