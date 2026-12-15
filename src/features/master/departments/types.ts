import type { EmployeeLevel } from "../employees/types";

export interface DepartmentApprover {
  id: string;
  national_id: string;
  full_name: string;
  level: EmployeeLevel;
}

export interface Department {
  id: string;
  name: string;
  is_active: boolean;
  employees_count?: number;
  approvers?: DepartmentApprover[];
}

export interface DepartmentListParams {
  page?: number;
  per_page?: number;
  q?: string;
  status?: "active" | "inactive";
}

export interface DepartmentList {
  data: Department[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export interface CreateDepartmentInput {
  name: string;
}

export interface UpdateDepartmentInput {
  name?: string;
  is_active?: boolean;
}

export interface DeleteDepartmentResult {
  deleted: boolean;
  message: string;
}
