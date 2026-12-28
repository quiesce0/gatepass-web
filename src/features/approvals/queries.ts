import { queryOptions } from "@tanstack/react-query";
import { approvalService } from "./services";
import type { ApprovalSearch } from "./types";

export const approvalsQuery = (search: ApprovalSearch) =>
  queryOptions({
    queryKey: ["approvals", "list", search],
    queryFn: () => approvalService.list(search),
  });

export const decisionQuery = (permitId: string) =>
  queryOptions({
    queryKey: ["approvals", "decision", permitId],
    queryFn: () => approvalService.decision(permitId),
  });
