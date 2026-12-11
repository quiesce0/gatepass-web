import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/analytics/reports")({
  staticData: { breadcrumb: "Laporan" },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/analytics/reports"!</div>;
}
