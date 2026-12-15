import { http } from "@/lib/http";
import { getData, toSearchParams } from "@/lib/utils/api";
import type {
  CreateGoodsCategoryInput,
  DeleteGoodsCategoryResult,
  GoodsCategory,
  GoodsCategoryList,
  GoodsCategoryListParams,
  UpdateGoodsCategoryInput,
} from "./types";

export const goodsCategoryService = {
  list: (params: GoodsCategoryListParams, signal?: AbortSignal): Promise<GoodsCategoryList> =>
    http
      .get("master/goods-categories", { searchParams: toSearchParams(params), signal })
      .json<GoodsCategoryList>(),

  create: (input: CreateGoodsCategoryInput): Promise<GoodsCategory> =>
    getData<GoodsCategory>(http.post("master/goods-categories", { json: input })),

  update: (id: string, input: UpdateGoodsCategoryInput): Promise<GoodsCategory> =>
    getData<GoodsCategory>(http.put(`master/goods-categories/${id}`, { json: input })),

  remove: (id: string): Promise<DeleteGoodsCategoryResult> =>
    http.delete(`master/goods-categories/${id}`).json<DeleteGoodsCategoryResult>(),
};
