import { queryOptions } from "@tanstack/react-query";
import { gateService } from "./services";
import type { GateSearch } from "./types";

export const gateListQuery = (search: GateSearch) =>
  queryOptions({
    queryKey: ["gate", "list", search],
    queryFn: () => gateService.list(search),
    refetchInterval: 30_000,
  });

export const gatePhotoQuery = (permitId: string, attachmentId: string) =>
  queryOptions({
    queryKey: ["gate", "photo", permitId, attachmentId],
    queryFn: () => gateService.photo(permitId, attachmentId),
    staleTime: Infinity,
  });
