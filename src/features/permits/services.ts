import { http } from "@/lib/http";
import { getData, toSearchParams } from "@/lib/utils/api";
import type {
  GoodsPermitOptions,
  Permit,
  PermitList,
  PermitListParams,
  PlannedApprovalStep,
} from "./types";

export const permitService = {
  goodsOptions: (signal?: AbortSignal): Promise<GoodsPermitOptions> =>
    getData<GoodsPermitOptions>(http.get("permits/goods/options", { signal })),

  approvalFlow: (requesterId: string, signal?: AbortSignal): Promise<PlannedApprovalStep[]> =>
    getData<PlannedApprovalStep[]>(
      http.get("permits/goods/approval-flow", {
        searchParams: { requester_id: requesterId },
        signal,
      }),
    ),

  createGoods: (body: FormData): Promise<Permit> =>
    getData<Permit>(http.post("permits/goods", { body })),

  list: (params: PermitListParams, signal?: AbortSignal): Promise<PermitList> =>
    http
      .get("permits", {
        searchParams: toSearchParams(params),
        signal,
      })
      .json<PermitList>(),

  detail: (id: string, signal?: AbortSignal): Promise<Permit> =>
    getData<Permit>(http.get(`permits/${id}`, { signal })),

  cancel: (id: string): Promise<Permit> => getData<Permit>(http.post(`permits/${id}/cancel`)),

  resendEmail: (id: string): Promise<{ message: string }> =>
    http.post(`permits/${id}/resend-email`).json<{ message: string }>(),
};
