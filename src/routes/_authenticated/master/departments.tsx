import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/master/departments")({
  staticData: { breadcrumb: "Departemen" },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/master/departments"!</div>;
}
