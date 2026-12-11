import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/error")({
  loader: () => {
    console.log("loader jalan");
    if (Math.random() < 0.7) throw new Error("Tes error");
  },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/error"!</div>;
}
