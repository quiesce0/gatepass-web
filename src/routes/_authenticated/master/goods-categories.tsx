import { noop } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { GoodsCategoriesPage } from "@/features/master/goods-categories/components/goods-categories-page";
import { GOODS_CATEGORY_PAGE_SIZE } from "@/features/master/goods-categories/constants";
import { goodsCategoryListQuery } from "@/features/master/goods-categories/queries";
import { goodsCategorySearchSchema } from "@/features/master/goods-categories/schemas";

export const Route = createFileRoute("/_authenticated/master/goods-categories")({
  validateSearch: goodsCategorySearchSchema,

  loaderDeps: ({ search }) => ({
    page: search.page,
    q: search.q,
    status: search.status,
  }),

  loader: ({ context, deps }) => {
    void context.queryClient
      .query(
        goodsCategoryListQuery({
          ...deps,
          per_page: GOODS_CATEGORY_PAGE_SIZE,
        }),
      )
      .catch(noop);
  },

  component: GoodsCategoriesPage,
});
