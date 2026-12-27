export type RoleCode = "admin" | "hr" | "security" | "employee";

export interface Role {
  code: RoleCode;
  name: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface User {
  id: string;
  employee_id: string;
  employee_number: string;
  full_name: string;
  email: string | null;
  roles: Role[];
  department: Department | null;
  is_approver?: boolean;
  is_active: boolean;
  must_change_password: boolean;
  last_login_at: string | null;
}

export interface EmployeeOption {
  id: string;
  employee_number: string;
  full_name: string;
}

export interface UserOptions {
  roles: Role[];
  departments: Department[];
  employees: EmployeeOption[];
}

export interface UserListParams {
  page?: number;
  per_page?: number;
  q?: string;
  department_id?: string;
  role?: RoleCode;
  status?: "active" | "inactive";
}

export interface UserList {
  data: User[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export interface CreateUserInput {
  employee_id: string;
  email: string | null;
  password: string | null;
  roles: RoleCode[];
  must_change_password: boolean;
}

export interface UpdateUserInput {
  email?: string | null;
  roles?: RoleCode[];
  is_active?: boolean;
  must_change_password?: boolean;
}

export interface CreatedUser {
  data: User;
  temporary_password: string | null;
}

export interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  currentUser: User;
}

export interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}

export interface DeleteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}
