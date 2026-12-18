export interface GoodsCategory {
  id: string;
  name: string;
  description: string | null;
  default_color: string;
  custom_color: string | null;
  color: string;
  requires_vehicle: boolean;
  sort_order: number;
  is_active: boolean;
  permits_count?: number;
}

export interface GoodsCategoryListParams {
  page?: number;
  per_page?: number;
  q?: string;
  status?: "active" | "inactive";
}

export interface GoodsCategoryList {
  data: GoodsCategory[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

export interface CreateGoodsCategoryInput {
  name: string;
  description: string | null;
  color: string;
  requires_vehicle: boolean;
}

export interface UpdateGoodsCategoryInput {
  name?: string;
  description?: string | null;
  custom_color?: string | null;
  requires_vehicle?: boolean;
  is_active?: boolean;
}

export interface DeleteGoodsCategoryResult {
  deleted: boolean;
  message: string;
}

export interface GoodsCategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: GoodsCategory | null;
}

export interface DeleteGoodsCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: GoodsCategory | null;
}

export interface ColorFieldProps {
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}
