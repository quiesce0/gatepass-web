import { createFileRoute } from "@tanstack/react-router";
import { VerifyPage } from "@/features/verify/components/verify-page";
import { verifyQuery } from "@/features/verify/queries";

export const Route = createFileRoute("/verify/$token")({
  loader: ({ context, params }) => {
    context.queryClient.query(verifyQuery(params.token)).catch(() => {});
  },
  component: VerifyPage,
});
