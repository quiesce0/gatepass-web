import type { ComponentProps } from "react";
import type { Pagination } from "@/components/shared/table-pagination";
import type { Permit } from "@/features/permits/types";
import type { ApprovalFlow } from "../permits/components/approval-flow";

export type ApprovalAction = "approve" | "reject";

export interface ApprovalSearch {
  q?: string;
  page?: number;
}

export interface ApprovalDecision {
  step_no: number;
  is_override: boolean;
}

export interface ApprovalList {
  data: Permit[];
  meta: ComponentProps<typeof Pagination>["meta"];
  decisions: Record<string, ApprovalDecision | null>;
}

export interface DecisionResponse {
  decision: ApprovalDecision | null;
}

export interface DecisionInput {
  permitId: string;
  action: ApprovalAction;
  stepNo: number;
}

export interface ApprovalActionsProps {
  permitId: string;
}

export interface ApprovalCardProps {
  permit: Permit;
  stepNo?: number;
  isPending: boolean;
  onOpen: (permit: Permit) => void;
  onSubmit: (permit: Permit, action: ApprovalAction) => void;
}

export interface EmailApprovalDetail {
  permit_no: string;
  permit_type: "GOODS" | "EMPLOYEE";
  permit_status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  step_status: "WAITING" | "PENDING" | "APPROVED" | "REJECTED" | "SKIPPED" | "CANCELLED";
  can_decide: boolean;
  stage: "DEPARTMENT" | "HR";
  approver_name: string | null;
  requester_name: string | null;
  department: string | null;
  purpose: string;
  planned_out_at: string | null;
  planned_return_at: string | null;
  category: string | null;
  category_color: string | null;
  approvals: ComponentProps<typeof ApprovalFlow>["steps"];
  items: Array<{
    name: string;
    qty: number;
  }>;
  attachments: Array<{
    id: string;
    original_name: string;
    mime: string;
    size_bytes: number;
    url: string;
  }>;
}
