export type EmployeeLevel = "STAFF" | "SUPERVISOR" | "MANAGER";

export interface Department {
  id: string;
  name: string;
}

export interface DepartmentOption extends Department {
  is_active: boolean;
}

export interface EmployeeApprover {
  id: string;
  national_id: string;
  full_name: string;
  level: EmployeeLevel;
  is_active: boolean;
}

export interface ApproverOption {
  id: string;
  national_id: string;
  full_name: string;
  level: EmployeeLevel;
  department_id: string;
}

export interface ApproverCandidate extends EmployeeApprover {
  department_id?: string;
}

export interface Employee {
  id: string;
  national_id: string;
  full_name: string;
  department: Department | null;
  level: EmployeeLevel;
  is_active: boolean;
  approvers: EmployeeApprover[];
  subordinates_count?: number;
  has_account: boolean;
}

export interface EmployeeOptions {
  levels: { value: EmployeeLevel; label: string }[];
  departments: DepartmentOption[];
  approvers: ApproverOption[];
}

export interface EmployeeListParams {
  page?: number;
  per_page?: number;
  q?: string;
  department_id?: string;
  level?: EmployeeLevel;
  status?: "active" | "inactive";
  approver_id?: string;
  without_approver?: true;
}

export interface EmployeeList {
  data: Employee[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export interface EmployeeInput {
  national_id: string;
  full_name: string;
  department_id: string;
  level: EmployeeLevel;
  approver_ids: string[];
  is_active: boolean;
}

export type CreateEmployeeInput = Omit<EmployeeInput, "is_active">;
export type UpdateEmployeeInput = Partial<EmployeeInput>;

export interface DeleteEmployeeResult {
  deleted: boolean;
  message: string;
}

export interface EmployeeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
}
