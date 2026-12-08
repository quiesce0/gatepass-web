import type { PaginationParams } from "@/types/api/common";

export interface User {
  id: string;
  username: string;
  full_name: string;
  email: string;
  role: Role;
  department: Department;
  is_active: boolean;
  last_login_at: string;
}

export interface Role {
  code: string;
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
    code: string;
    name: string;
  }[];
  departments: {
    id: string;
    name: string;
  }[];
}

export interface UserParams extends PaginationParams {
  q?: string;
  role?: string;
  departmentId?: string;
  status?: "all" | "active" | "inactive";
}
