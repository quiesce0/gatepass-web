import { cn } from "cn";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DataTableProps } from "@/types/components/data-table";

export const DataTable = <T,>({
  data,
  columns,
  isLoading = false,
  toolbar,
  footer,
  emptyState,
  getRowKey,
  onRowClick,
  className,
}: DataTableProps<T>) => {
  return (
    <Table
      className={cn("w-full min-w-200 table-fixed", className)}
      isLoading={isLoading}
      aria-busy={isLoading}
      toolbar={toolbar}
      footer={footer}
    >
      <colgroup>
        {columns.map((col) => (
          <col key={col.id} className={col.colClassName} />
        ))}
      </colgroup>

      <TableHeader>
        <TableRow>
          {columns.map((col) => (
            <TableHead key={col.id} className={col.className}>
              {col.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>

      <TableBody
        className={cn(
          "transition-opacity duration-150",
          isLoading && "pointer-events-none opacity-50",
        )}
      >
        {data.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length} className="h-48">
              {emptyState ?? (
                <div className="flex flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
                  Tidak ada data
                </div>
              )}
            </TableCell>
          </TableRow>
        ) : (
          data.map((row) => (
            <TableRow
              key={getRowKey(row)}
              className={onRowClick ? "cursor-pointer" : undefined}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((col) => (
                <TableCell key={col.id} className={col.className}>
                  {col.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
};
