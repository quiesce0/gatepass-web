import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthPage } from "@/features/auth/components/auth-page";
import { DEFAULT_AUTHENTICATED_PATH } from "@/features/auth/constants";
import { authQueries } from "@/features/auth/queries";
import { authSearchSchema } from "@/features/auth/schemas";

export const Route = createFileRoute("/auth/")({
  validateSearch: authSearchSchema,
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.query(authQueries.me());
    if (user) {
      throw redirect({ to: DEFAULT_AUTHENTICATED_PATH });
    }
  },
  component: AuthPage,
});
