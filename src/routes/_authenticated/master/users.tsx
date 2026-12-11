import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/master/users")({
  staticData: { breadcrumb: "Pengguna" },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/master/users"!</div>;
}
