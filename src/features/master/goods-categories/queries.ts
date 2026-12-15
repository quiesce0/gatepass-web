import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { GOODS_CATEGORY_KEYS } from "./constants";
import { goodsCategoryService } from "./services";
import type { GoodsCategoryListParams } from "./types";

export const goodsCategoryListQuery = (params: GoodsCategoryListParams) =>
  queryOptions({
    queryKey: GOODS_CATEGORY_KEYS.list(params),
    queryFn: ({ signal }) => goodsCategoryService.list(params, signal),
    placeholderData: keepPreviousData,
  });
