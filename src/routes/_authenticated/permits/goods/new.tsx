import { createFileRoute } from "@tanstack/react-router";
import { GoodsPermitCreatePage } from "@/features/permits/components/goods-permit-create-page";
import { goodsPermitOptionsQuery } from "@/features/permits/queries";

export const Route = createFileRoute("/_authenticated/permits/goods/new")({
  loader: ({ context }) => {
    void context.queryClient.query(goodsPermitOptionsQuery()).catch(() => {});
  },

  component: GoodsPermitCreatePage,
});
