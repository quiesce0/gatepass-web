import type { ComponentProps, ReactNode } from "react";
import type { Input } from "@/components/ui/input";
import type { Textarea } from "@/components/ui/textarea";
import type { VerifyPermit } from "@/features/verify/types";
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
  category: {
    id: string;
    name: string;
    color: string;
    requires_vehicle: boolean;
  } | null;
  ownership_status: OwnershipStatus;
  borrow_note: string | null;
  vehicle_plate_no: string | null;
  vehicle_driver: string | null;
  items_count?: string | number;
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
  created_by?: { id: string | null; employee_id: string | null; full_name: string | null };
  goods?: PermitGoods;
  items?: PermitItem[];
  attachments?: PermitAttachment[];
  approval_steps?: PermitApprovalStep[];
  can_cancel?: boolean;
  verify_token?: string;
}

export interface PermitListParams {
  page?: number;
  per_page?: number;
  q?: string;
  requester_name?: string;
  status?: PermitStatus;
  permit_type?: PermitType;
  scope?: "mine";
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

export interface FormSectionProps {
  step: number;
  title: string;
  description?: string;
  children: ReactNode;
}

export interface FieldShellProps {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export interface BaseFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  onBlur: () => void;
  onChange: (value: string) => void;
}

export interface TimeInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
}

export type TextFieldProps = BaseFieldProps &
  Pick<ComponentProps<typeof Input>, "placeholder" | "maxLength" | "className">;

export type TextareaFieldProps = BaseFieldProps &
  Pick<ComponentProps<typeof Textarea>, "placeholder" | "maxLength" | "rows"> & {
    hint?: string;
  };

export interface ApprovalFlowPreviewProps {
  requesterId: string;
}

export interface RequesterFieldProps {
  id: string;
  requesters: GoodsPermitOptions["requesters"];
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (id: string) => void;
}

export interface CategoryPickerProps {
  categories: CategoryOption[];
  value: string;
  onChange: (id: string) => void;
}

export interface OwnershipPickerProps {
  value: OwnershipStatus;
  onChange: (value: OwnershipStatus) => void;
}

export interface GoodsItemRowsProps {
  rows: ItemRow[];
  onChange: (rows: ItemRow[]) => void;
}

export interface PhotoUploaderProps {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
}

export interface PhotoPreviewProps {
  file: File;
  alt?: string;
  contain?: boolean;
}

export interface GoodsPermitFormProps {
  options: GoodsPermitOptions;
}

export interface PermitStatusBadgeProps {
  status: PermitStatus;
}

export type ApprovalStep = PlannedApprovalStep | PermitApprovalStep;

export interface ApprovalFlowProps {
  steps: ApprovalStep[];
}

export interface PermitSummaryProps {
  values: GoodsPermitFormValues;
  options: GoodsPermitOptions;
}

export interface PhotoFile {
  id: string;
  file: File;
}

export interface PermitHistorySearch
  extends Pick<
    PermitListParams,
    "q" | "requester_name" | "status" | "page"
  > { }

export interface PermitQrProps {
  token: string;
}

export interface PermitDocumentProps {
  permit: VerifyPermit;
  qrImage: string;
}

export interface PdfCheckProps {
  checked: boolean;
  label: string;
  hint?: string | null;
}

export interface PdfStampProps {
  title: string;
  role: string;
  tone: "blue" | "green";
  name?: string | null;
  time?: string | null;
}

export interface PdfLineProps {
  label: string;
  value?: string | null;
}
