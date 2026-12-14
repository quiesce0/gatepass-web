import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthenticatedLayout } from "@/layouts/authenticated-layout";
import { meQuery } from "@/features/auth/queries";
import { requireAccess } from "@/lib/utils/access";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    const user = await context.queryClient.query(meQuery());

    if (!user) {
      throw redirect({ to: "/auth", search: { reason: "unauthorized" } });
    }

    requireAccess(user, location.pathname);

    return { user };
  },
  component: AuthenticatedLayout,
});
