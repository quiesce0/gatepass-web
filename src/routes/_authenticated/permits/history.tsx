import { createFileRoute } from "@tanstack/react-router";
import { PermitHistoryPage } from "@/features/permits/components/permit-history-page";
import { PERMIT_PAGE_SIZE, PERMIT_STATUS_OPTIONS } from "@/features/permits/constants";
import { permitListQuery } from "@/features/permits/queries";
import type { PermitHistorySearch } from "@/features/permits/types";

export const Route = createFileRoute("/_authenticated/permits/history")({
  validateSearch: (search: Record<string, unknown>): PermitHistorySearch => ({
    q: search.q ? String(search.q) : undefined,
    status: PERMIT_STATUS_OPTIONS.find((option) => option.value === search.status)?.value,
    page: Number(search.page) > 1 ? Math.trunc(Number(search.page)) : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    context.queryClient
      .query(permitListQuery({ ...deps, scope: "mine", per_page: PERMIT_PAGE_SIZE }))
      .catch(() => {});
  },
  component: PermitHistoryPage,
});
