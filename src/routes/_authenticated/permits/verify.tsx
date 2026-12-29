import { createFileRoute } from "@tanstack/react-router";
import { GatePage } from "@/features/gate/components/gate-page";
import { gateListQuery } from "@/features/gate/queries";
import type { GateSearch } from "@/features/gate/types";

export const Route = createFileRoute("/_authenticated/permits/verify")({
  validateSearch: (search: Record<string, unknown>): GateSearch => ({
    tab: search.tab === "outside" ? "outside" : undefined,
    page: Number(search.page) > 1 ? Math.trunc(Number(search.page)) : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    context.queryClient.query(gateListQuery(deps)).catch(() => {});
  },
  component: GatePage,
});
