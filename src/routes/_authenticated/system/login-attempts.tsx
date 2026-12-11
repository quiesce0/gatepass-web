import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/system/login-attempts")({
  staticData: { breadcrumb: "Percobaan Login" },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/system/login-attempts"!</div>;
}
