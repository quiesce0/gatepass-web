import { createFileRoute } from "@tanstack/react-router";
import { goodsPermitOptionsQuery } from "@/features/permits/queries";
import { noop } from "@tanstack/react-query";
import { GoodsPermitCreatePage } from "@/features/permits/components/permit-create-page";

export const Route = createFileRoute("/_authenticated/permits/create")({
  loader: ({ context }) => {
    void context.queryClient.query(goodsPermitOptionsQuery()).catch(noop);
  },

  component: GoodsPermitCreatePage,
});
