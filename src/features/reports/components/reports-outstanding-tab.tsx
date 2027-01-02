import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { DataTable } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/table-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { OWNERSHIP_LABELS } from "@/features/permits/constants";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toErrorMessage } from "@/lib/utils/api";
import { reportOutstandingQuery } from "../queries";
import type { ReportOutstandingRow, ReportSearch } from "../types";

type ReportsOutstandingTabProps = {
  search: ReportSearch;
  onOverdueOnlyChange: (value: boolean) => void;
  onPageChange: (page: number) => void;
};

export const ReportsOutstandingTab = ({
  search,
  onOverdueOnlyChange,
  onPageChange,
}: ReportsOutstandingTabProps) => {
  const navigate = useNavigate();
  const { data, isLoading, isFetching, error } = useQuery({
    ...reportOutstandingQuery(search),
    placeholderData: keepPreviousData,
  });

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{toErrorMessage(error)}</AlertDescription>
      </Alert>
    );
  }

  return (
    <DataTable<ReportOutstandingRow>
      className={cn(
        "min-w-225 table-fixed transition-opacity",
        isFetching && !isLoading && "opacity-70",
      )}
      data={data?.data ?? []}
      isLoading={isFetching}
      getRowKey={(row) => row.id}
      onRowClick={(row) => navigate({ to: "/permits/$permitId", params: { permitId: row.id } })}
      toolbar={
        <div className="flex min-w-0 flex-col gap-2.5 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Izin yang sudah keluar dan belum kembali. Klik baris untuk melihat detail.
          </p>
          <label className="flex shrink-0 cursor-pointer items-center gap-2 text-xs font-medium">
            <Switch
              checked={Boolean(search.overdue_only)}
              onCheckedChange={(checked) => onOverdueOnlyChange(Boolean(checked))}
            />
            Hanya terlambat
          </label>
        </div>
      }
      footer={
        data && (
          <Pagination
            meta={{
              current_page: data.current_page,
              last_page: data.last_page,
              per_page: data.per_page,
              total: data.total,
            }}
            onPageChange={onPageChange}
          />
        )
      }
      columns={[
        {
          id: "permit_no",
          header: "No. izin",
          colClassName: "w-[11.875rem]",
          cell: (row) => (
            <div className="min-w-0">
              <p className="truncate font-mono text-xsm leading-5 font-medium tabular-nums">
                {row.permit_no}
              </p>
              <p className="truncate text-tiny leading-4 text-muted-foreground">
                {OWNERSHIP_LABELS[row.ownership_status]}
              </p>
            </div>
          ),
        },
        {
          id: "requester",
          header: "Pemohon",
          colClassName: "w-[13.75rem]",
          cell: (row) => (
            <div className="min-w-0">
              <p className="truncate text-xsm leading-5 font-medium">{row.requester_name}</p>
              <p className="truncate text-tiny leading-4 text-muted-foreground">
                {[row.requester_number, row.department_name].filter(Boolean).join(" · ")}
              </p>
            </div>
          ),
        },
        {
          id: "category",
          header: "Kategori",
          colClassName: "w-[11.5rem]",
          cell: (row) =>
            row.category ? (
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="size-3 shrink-0 rounded-full border border-black/10"
                  style={{ backgroundColor: row.category.color }}
                  aria-hidden
                />
                <span className="truncate text-xsm">{row.category.name}</span>
              </div>
            ) : (
              <span className="text-xsm text-muted-foreground">-</span>
            ),
        },
        {
          id: "gate_out_at",
          header: "Keluar aktual",
          colClassName: "w-[10.625rem]",
          cell: (row) => (
            <span className="text-xsm tabular-nums">
              {row.gate_out_at ? formatPermitDateTime(row.gate_out_at) : "-"}
            </span>
          ),
        },
        {
          id: "planned_return_at",
          header: "Rencana kembali",
          colClassName: "w-[10.625rem]",
          cell: (row) => (
            <span className="text-xsm tabular-nums">
              {row.planned_return_at
                ? formatPermitDateTime(row.planned_return_at)
                : "Tidak ditentukan"}
            </span>
          ),
        },
        {
          id: "status",
          header: "Status",
          colClassName: "w-36",
          cell: (row) =>
            row.is_overdue ? (
              <Badge variant="destructive">Terlambat {row.overdue_hours} jam</Badge>
            ) : (
              <Badge variant="warning">Di luar</Badge>
            ),
        },
      ]}
    />
  );
};
