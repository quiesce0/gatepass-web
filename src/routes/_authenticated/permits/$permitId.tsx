import { createFileRoute } from "@tanstack/react-router";
import { PermitDetailPage } from "@/features/permits/components/permit-detail-page";
import { permitDetailQuery } from "@/features/permits/queries";

export const Route = createFileRoute("/_authenticated/permits/$permitId")({
  loader: ({ context, params }) => {
    void context.queryClient.query(permitDetailQuery(params.permitId)).catch(() => {});
  },

  component: PermitDetailPage,
});
