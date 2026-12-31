import { http } from "@/lib/http";
import { getData } from "@/lib/utils/api";
import type {
  ApprovalAction,
  ApprovalList,
  ApprovalSearch,
  DecisionInput,
  DecisionResponse,
  EmailApprovalDetail,
} from "./types";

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
  emailDetail: (token: string) => getData<EmailApprovalDetail>(http.get(`decide/${token}`)),
  emailDecide: (token: string, action: ApprovalAction) =>
    http.post(`decide/${token}`, { json: { action } }).json<{ message: string }>(),
};
