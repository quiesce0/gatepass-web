import type { PaginationParams } from "@/types/api/common";

export type RoleCode = "admin" | "hr" | "security" | "employee";

export interface User {
  id: string;
  full_name: string;
  national_id: string;
  email: string | null;
  roles: { code: RoleCode; name: string }[];
  is_approver?: boolean;
  department: Department;
  is_active: boolean;
  last_login_at: string;
}

export interface Role {
  code: RoleCode;
  name: string;
}

export interface Department {
  name: string;
}

export interface UserSummary {
  total: number;
  active: number;
  inactive: number;
}

export interface UserOptions {
  roles: {
    id: string;
    code: RoleCode;
    name: string;
  }[];
  departments: {
    id: string;
    name: string;
  }[];
}

export interface UserParams extends PaginationParams {
  q?: string;
  role?: RoleCode;
  departmentId?: string;
  status?: "all" | "active" | "inactive";
}
