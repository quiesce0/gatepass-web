import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/permits/verify")({
  staticData: { breadcrumb: "Verifikasi" },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/permits/verify"!</div>;
}
