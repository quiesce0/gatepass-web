import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthenticatedLayout } from "@/layouts/authenticated-layout";
import { authQueries } from "@/features/auth/queries";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.query(authQueries.me());

    if (!user) {
      throw redirect({
        to: "/auth",
        search: {
          reason: "unauthorized",
        },
      });
    }

    return { user };
  },
  component: AuthenticatedLayout,
});
