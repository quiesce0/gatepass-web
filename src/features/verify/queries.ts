import { queryOptions } from "@tanstack/react-query";
import { gateService } from "@/features/gate/services";
import { verifyService } from "./services";

export const verifyQuery = (token: string) =>
  queryOptions({
    queryKey: ["verify", token],
    queryFn: () => verifyService.detail(token),
    retry: false,
  });

export const verifyGateQuery = (token: string) =>
  queryOptions({
    queryKey: ["verify", token, "gate"],
    queryFn: () => gateService.lookup(token),
  });
