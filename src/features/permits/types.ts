import type { EmployeeLevel } from "../master/employees/types";

export type PermitType = "EMPLOYEE" | "GOODS";
export type PermitStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
export type ApprovalStage = "DEPARTMENT" | "HR";
export type ApprovalStatus =
  | "WAITING"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SKIPPED"
  | "CANCELLED";
export type OwnershipStatus = "NONE" | "BORROWED" | "PERSONAL" | "COOPERATIVE";

export interface PersonRef {
  id: string;
  employee_number: string;
  full_name: string;
}

export interface DepartmentRef {
  id: string;
  name: string;
}

export interface RequesterOption extends PersonRef {
  level: EmployeeLevel;
  department: DepartmentRef | null;
}

export interface CategoryOption {
  id: string;
  name: string;
  description: string | null;
  color: string;
  requires_vehicle: boolean;
}

export interface GoodsPermitOptions {
  default_requester_id: string;
  requesters: RequesterOption[];
  categories: CategoryOption[];
}

/** Hasil pratinjau dari `GET /permits/goods/approval-flow`. */
export interface PlannedApprovalStep {
  step_no: number;
  stage: ApprovalStage;
  status: ApprovalStatus;
  note: string | null;
  approvers: PersonRef[];
}

export interface PermitApprovalStep extends PlannedApprovalStep {
  is_override: boolean;
  decided_at: string | null;
  decided_by: string | null;
}

export interface PermitItem {
  id: string;
  item_name: string;
  qty: string;
}

export interface PermitAttachment {
  id: string;
  original_name: string;
  mime: string;
  size_bytes: number;
  url: string;
}

export interface PermitGoods {
  category: { id: string; name: string; color: string; requires_vehicle: boolean } | null;
  ownership_status: OwnershipStatus;
  borrow_note: string | null;
  vehicle_plate_no: string | null;
  vehicle_driver: string | null;
}

export interface Permit {
  id: string;
  permit_no: string;
  permit_type: PermitType;
  status: PermitStatus;
  purpose: string;
  planned_out_at: string;
  planned_return_at: string | null;
  created_at: string;
  requester?: PersonRef;
  department?: DepartmentRef | null;
  created_by?: { id: string | null; full_name: string | null };
  goods?: PermitGoods;
  items?: PermitItem[];
  attachments?: PermitAttachment[];
  approval_steps?: PermitApprovalStep[];
  can_cancel?: boolean;
}

export interface PermitListParams {
  page?: number;
  per_page?: number;
  q?: string;
  status?: PermitStatus;
}

export interface PermitList {
  data: Permit[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export interface ItemRow {
  key: string;
  item_name: string;
  qty: string;
}

export interface GoodsPermitFormValues {
  requester_id: string;
  category_id: string;
  out_date: string;
  out_time: string;
  has_return: boolean;
  return_date: string;
  return_time: string;
  purpose: string;
  ownership_status: OwnershipStatus;
  borrow_note: string;
  vehicle_plate_no: string;
  vehicle_driver: string;
  items: ItemRow[];
  photos: File[];
}

export type GoodsPermitErrorKey =
  | "requester_id"
  | "category_id"
  | "out_date"
  | "out_time"
  | "return_date"
  | "return_time"
  | "purpose"
  | "ownership_status"
  | "borrow_note"
  | "vehicle_plate_no"
  | "vehicle_driver"
  | "items"
  | "photos";

export type GoodsPermitErrors = Partial<Record<GoodsPermitErrorKey, string>>;

export interface CancelPermitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permit: Permit | null;
}
