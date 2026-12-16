import type { EmployeeLevel } from "../master/employees/types";

export type OwnershipStatus = "NONE" | "BORROWED" | "PERSONAL" | "COOPERATIVE";

export interface PermitEmployee {
  id: string;
  national_id: string;
  full_name: string;
  department_id: string;
  department_name: string;
  level: EmployeeLevel;
}

export interface CategoryOption {
  id: string;
  name: string;
  description?: string;
  color: string;
  requires_vehicle: boolean;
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

export interface ApprovalFlowStep {
  step_no: number;
  label: string;
  names: string[];
  skipped?: boolean;
  auto_approved?: boolean;
}
