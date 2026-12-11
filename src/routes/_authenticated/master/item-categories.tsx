import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/master/item-categories")({
  staticData: { breadcrumb: "Kategori Barang" },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/master/item-categories"!</div>;
}
