import type { ComponentProps } from "react";
import type { Pagination } from "@/components/shared/table-pagination";

export type LoginAttemptStatus = "success" | "failed";
export type LoginAttemptReason = "invalid_credentials" | "inactive_account" | "user_not_found";
export type LoginAttemptSort = "newest" | "oldest" | "identifier_asc" | "identifier_desc";

export interface LoginAttemptSearch {
  q?: string;
  status?: LoginAttemptStatus;
  failure_reason?: LoginAttemptReason;
  from?: string;
  to?: string;
  sort?: LoginAttemptSort;
  page?: number;
}

export interface LoginAttempt {
  id: string;
  user_id: string | null;
  user_name: string | null;
  identifier: string;
  ip_address: string;
  user_agent: string | null;
  is_success: boolean;
  failure_reason: LoginAttemptReason | null;
  attempted_at: string;
}

export interface LoginAttemptSummary {
  total: number;
  success: number;
  failed: number;
  unique_users: number;
}

export interface LoginAttemptResponse {
  data: LoginAttempt[];
  meta: ComponentProps<typeof Pagination>["meta"];
  summary: LoginAttemptSummary;
}
