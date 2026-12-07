import type { ReactNode } from "react";

export interface ColumnDef<T> {
  id: string;
  header: ReactNode;
  colClassName?: string;
  className?: string;
  cell: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;
  toolbar?: ReactNode;
  footer?: ReactNode;
  emptyState?: ReactNode;
  getRowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  className?: string;
}
