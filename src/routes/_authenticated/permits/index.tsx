import { createFileRoute } from "@tanstack/react-router";
import { PermitsPage } from "@/features/permits/components/permits-page";
import { PERMIT_PAGE_SIZE } from "@/features/permits/constants";
import { permitListQuery } from "@/features/permits/queries";
import { permitSearchSchema } from "@/features/permits/schemas";
import { noop } from "@tanstack/react-query";

export const Route = createFileRoute("/_authenticated/permits/")({
  validateSearch: permitSearchSchema,

  loaderDeps: ({ search }) => ({
    page: search.page,
    q: search.q,
    status: search.status,
  }),

  loader: ({ context, deps }) => {
    void context.queryClient
      .query(
        permitListQuery({
          ...deps,
          per_page: PERMIT_PAGE_SIZE,
        }),
      )
      .catch(noop);
  },

  component: PermitsPage,
});
