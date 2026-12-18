export interface Department {
  id: string;
  name: string;
  is_active: boolean;
  employees_count?: number;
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

export interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department: Department | null;
}

export interface DeleteDepartmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department: Department | null;
}
