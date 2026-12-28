import { http } from "@/lib/http";
import type { ApprovalList, ApprovalSearch, DecisionInput, DecisionResponse } from "./types";

export const approvalService = {
  list: ({ q, page = 1 }: ApprovalSearch) =>
    http
      .get("approvals", { searchParams: { page: String(page), ...(q ? { q } : {}) } })
      .json<ApprovalList>(),
  decision: (permitId: string) => http.get(`permits/${permitId}`).json<DecisionResponse>(),
  decide: ({ permitId, action, stepNo }: DecisionInput) =>
    http
      .post(`permits/${permitId}/${action}`, { json: { step_no: stepNo } })
      .json<DecisionResponse>(),
};
