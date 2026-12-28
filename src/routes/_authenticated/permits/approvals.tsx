import { createFileRoute } from "@tanstack/react-router";
import { ApprovalsPage } from "@/features/approvals/components/approvals-page";
import { approvalsQuery } from "@/features/approvals/queries";
import type { ApprovalSearch } from "@/features/approvals/types";

export const Route = createFileRoute("/_authenticated/permits/approvals")({
  validateSearch: (search: Record<string, unknown>): ApprovalSearch => ({
    q: search.q ? String(search.q) : undefined,
    page: Number(search.page) > 1 ? Math.trunc(Number(search.page)) : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => {
    context.queryClient.query(approvalsQuery(deps)).catch(() => {});
  },
  component: ApprovalsPage,
});
