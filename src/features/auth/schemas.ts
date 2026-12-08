import * as v from "valibot";

export const loginSchema = v.object({
	username: v.pipe(
		v.string(),
		v.nonEmpty("Username wajib diisi"),
		v.minLength(3, "Username minimal 3 karakter"),
	),
	password: v.pipe(
		v.string(),
		v.nonEmpty("Password wajib diisi"),
		v.minLength(6, "Password minimal 6 karakter"),
	),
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
