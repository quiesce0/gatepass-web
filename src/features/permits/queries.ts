import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { PERMIT_KEYS } from "./constants";
import { permitService } from "./services";
import type { PermitListParams } from "./types";

export const permitListQuery = (params: PermitListParams) =>
  queryOptions({
    queryKey: PERMIT_KEYS.list(params),
    queryFn: ({ signal }) => permitService.list(params, signal),
    placeholderData: keepPreviousData,
  });

export const permitDetailQuery = (id: string) =>
  queryOptions({
    queryKey: PERMIT_KEYS.detail(id),
    queryFn: ({ signal }) => permitService.detail(id, signal),
  });

export const goodsPermitOptionsQuery = () =>
  queryOptions({
    queryKey: PERMIT_KEYS.goodsOptions(),
    queryFn: ({ signal }) => permitService.goodsOptions(signal),
  });

export const approvalFlowQuery = (requesterId: string) =>
  queryOptions({
    queryKey: PERMIT_KEYS.approvalFlow(requesterId),
    queryFn: ({ signal }) => permitService.approvalFlow(requesterId, signal),
    enabled: Boolean(requesterId),
    retry: false,
  });
