import type { ComponentProps } from "react";
import type { Pagination } from "@/components/shared/table-pagination";
import type { OwnershipStatus, PermitStatus } from "@/features/permits/types";

export type ReportTab = "summary" | "outstanding";
export type ReportDateField = "planned_out_at" | "created_at";
export type ReportGroupBy = "day" | "month" | "year";

export interface ReportSearch {
  tab?: ReportTab;
  from?: string;
  to?: string;
  date_field?: ReportDateField;
  group_by?: ReportGroupBy;
  status?: PermitStatus;
  ownership_status?: OwnershipStatus;
  q?: string;
  overdue_only?: boolean;
  page?: number;
}

export interface ReportRange {
  from: string;
  to: string;
  date_field: ReportDateField;
}

export interface ReportSummary {
  range: ReportRange;
  total_permits: number;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
  total_items: number;
  out_count: number;
  returned_count: number;
  outstanding_count: number;
  overdue_count: number;
}

export interface ReportTrendPoint {
  period: string;
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
}

export interface ReportTrend {
  range: ReportRange;
  group_by: ReportGroupBy;
  items: ReportTrendPoint[];
}

export interface ReportCategoryItem {
  category_id: string;
  name: string;
  color: string;
  requires_vehicle: boolean;
  total_permits: number;
  percentage: number;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
  ownership: Record<OwnershipStatus, number>;
}

export interface ReportByCategory {
  range: ReportRange;
  total_permits: number;
  items: ReportCategoryItem[];
}

export interface ReportDepartmentItem {
  department_id: string;
  name: string;
  total_permits: number;
  percentage: number;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
  outstanding_count: number;
  overdue_count: number;
}

export interface ReportByDepartment {
  range: ReportRange;
  total_permits: number;
  items: ReportDepartmentItem[];
}

export interface ReportEmployeeRow {
  employee_id: string;
  employee_number: string;
  full_name: string;
  department_name: string | null;
  total_permits: number;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
  out_count: number;
  outstanding_count: number;
  overdue_count: number;
}

export interface ReportOutstandingRow {
  id: string;
  permit_no: string;
  purpose: string;
  requester_name: string;
  requester_number: string;
  department_name: string | null;
  category: { name: string; color: string } | null;
  ownership_status: OwnershipStatus;
  vehicle_plate_no: string | null;
  items: { item_name: string; qty: string }[];
  planned_out_at: string | null;
  planned_return_at: string | null;
  gate_out_at: string | null;
  is_overdue: boolean;
  overdue_hours: number;
}

export interface LaravelPaginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export type ReportPaginationMeta = ComponentProps<typeof Pagination>["meta"];

export type ReportExportKind = "permits" | "by-employee" | "outstanding";
export type ReportExportFormat = "xlsx" | "pdf" | "csv";

export interface ReportPermitRow {
  id: string;
  permit_no: string;
  status: PermitStatus;
  purpose: string;
  requester: { id: string; employee_number: string; full_name: string } | null;
  department: { id: string; name: string } | null;
  category: { id: string; name: string; color: string } | null;
  ownership_status: OwnershipStatus | null;
  vehicle_plate_no: string | null;
  vehicle_driver: string | null;
  items_count: number;
  items: { item_name: string; qty: string }[];
  planned_out_at: string | null;
  planned_return_at: string | null;
  gate_out_at: string | null;
  gate_in_at: string | null;
  created_at: string | null;
}

export interface ReportExportOptions {
  kind: ReportExportKind;
  format: ReportExportFormat;
  includeSummary: boolean;
  overdueOnly: boolean;
}
