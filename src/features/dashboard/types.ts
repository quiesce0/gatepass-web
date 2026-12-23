import type { PermitStatus } from "../permits/types";

export interface DashboardSummary {
  pending: number;
  created_this_month: number;
  approved_this_month: number;
  rejected_this_month: number;
  cancelled_this_month: number;
  approved_out_today: number;
}

export interface DashboardApprovals {
  department: number;
  hr: number;
  total: number;
}

export interface DashboardOutsidePermit {
  id: string;
  permit_no: string;
  requester: string | null;
  planned_return_at: string | null;
  is_overdue: boolean;
}

export interface DashboardGate {
  expected_out_today: number;
  outside_now: number;
  overdue_return: number;
  outside_list: DashboardOutsidePermit[];
}

export interface DashboardAttention {
  employees_without_approver: number | null;
  override_needed: number | null;
}

export interface DashboardCategory {
  id: string;
  name: string;
  color: string;
  total: number;
}

export interface DashboardTrendPoint {
  date: string;
  total: number;
}

export interface DashboardRecentPermit {
  id: string;
  permit_no: string;
  status: PermitStatus;
  requester: string | null;
  category: { name: string; color: string } | null;
  planned_out_at: string | null;
  created_at: string;
}

export interface Dashboard {
  generated_at: string;
  summary: DashboardSummary;
  approvals: DashboardApprovals;
  gate: DashboardGate | null;
  attention: DashboardAttention | null;
  by_category: DashboardCategory[];
  trend: DashboardTrendPoint[];
  recent: DashboardRecentPermit[];
}
