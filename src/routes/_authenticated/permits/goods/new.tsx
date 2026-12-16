import { GoodsPermitCreatePage } from "@/features/permits/components/goods-permit-create-page";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/permits/goods/new")({
  component: GoodsPermitCreatePage,
});
