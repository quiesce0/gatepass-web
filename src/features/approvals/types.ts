import type { ComponentProps } from "react";
import type { Pagination } from "@/components/shared/table-pagination";
import type { Permit } from "@/features/permits/types";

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
