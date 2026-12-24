import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/features/dashboard/components/dashboard-page";
import { dashboardQuery } from "@/features/dashboard/queries";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  loader: ({ context }) => {
    void context.queryClient.query(dashboardQuery()).catch(noop);
  },

  component: DashboardPage,
});
