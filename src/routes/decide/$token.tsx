import { createFileRoute } from "@tanstack/react-router";
import { DecidePage } from "@/features/approvals/components/decide-page";

export const Route = createFileRoute("/decide/$token")({
  component: DecidePage,
});
