import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { DataTable } from "@/components/shared/data-table";
import { TableActions } from "@/components/shared/table-actions";
import { Pagination } from "@/components/shared/table-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTableFilters } from "@/hooks/use-table-filters";
import type { Permit } from "@/features/permits/types";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toErrorMessage } from "@/lib/utils/api";
import { useApprovalMutations } from "../hooks/use-approval-mutations";
import { approvalsQuery } from "../queries";
import type { ApprovalAction, ApprovalSearch } from "../types";
import { Badge } from "@/components/ui/badge";

const routeApi = getRouteApi("/_authenticated/permits/approvals");

export const ApprovalsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { decide } = useApprovalMutations();

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<ApprovalSearch>({
      search,
      updateSearch: (updater, replace) => navigate({ search: updater, replace }),
      filterKeys: ["q"],
      searchKey: "q",
    });

  const {
    data: approvals,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({ ...approvalsQuery(search), placeholderData: keepPreviousData });

  const openDetail = (permit: Permit) =>
    navigate({
      to: "/permits/$permitId",
      params: { permitId: permit.id },
    });

  const submit = (permit: Permit, action: ApprovalAction) => {
    const decision = approvals?.decisions[permit.id];

    if (!decision) return;

    decide.mutate({ permitId: permit.id, action, stepNo: decision.step_no });
  };

  const toolbar = (
    <div className="flex min-w-0 items-center justify-between gap-2 p-3">
      <Input
        key={inputKey}
        type="search"
        defaultValue={search.q}
        onChange={(event) => onSearch(event.target.value)}
        placeholder="Cari nomor izin, NIK, atau nama"
        aria-label="Cari persetujuan"
        className="w-full min-w-0 max-w-xs"
      />
      <TableActions
        hasFilter={hasFilter}
        isFetching={isFetching}
        refreshLabel="Refresh daftar persetujuan"
        onReset={resetFilters}
        onRefresh={() => refetch()}
      />
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">Persetujuan</h1>
        <p className="text-sm text-muted-foreground">
          Izin yang menunggu keputusan. Klik baris untuk meninjau.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{toErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      <DataTable<Permit>
        className={cn(
          "min-w-225 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={approvals?.data ?? []}
        isLoading={isFetching}
        getRowKey={(permit) => permit.id}
        toolbar={toolbar}
        onRowClick={openDetail}
        footer={
          approvals && (
            <Pagination
              meta={approvals.meta}
              onPageChange={(page) => setParams({ page }, { resetPage: false })}
            />
          )
        }
        columns={[
          {
            id: "permit_no",
            header: "No. izin",
            colClassName: "w-[11.875rem]",
            cell: (permit) => (
              <div className="min-w-0">
                <p className="truncate font-mono text-xsm leading-5 font-medium tabular-nums">
                  {permit.permit_no}
                </p>
                <p className="truncate text-tiny leading-4 text-muted-foreground">
                  Diajukan {formatPermitDateTime(permit.created_at)}
                </p>
              </div>
            ),
          },
          {
            id: "requester",
            header: "Pemohon",
            colClassName: "w-[13.75rem]",
            cell: (permit) => (
              <div className="min-w-0">
                <p className="truncate text-xsm leading-5 font-medium">
                  {permit.requester?.full_name ?? "-"}
                </p>
                <p className="truncate text-tiny leading-4 text-muted-foreground">
                  {[permit.requester?.employee_number, permit.department?.name]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            ),
          },
          {
            id: "stage",
            header: "Tahap",
            colClassName: "w-28",
            cell: (permit) => {
              const decision = approvals?.decisions[permit.id];

              if (!decision) return <span className="text-xsm text-muted-foreground">-</span>;

              return (
                <Badge variant="outline">{decision.step_no === 1 ? "Atasan" : "Personalia"}</Badge>
              );
            },
          },
          {
            id: "category",
            header: "Kategori",
            colClassName: "w-[12.5rem]",
            cell: (permit) => {
              const category = permit.goods?.category;

              return category ? (
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-3 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: category.color }}
                    aria-hidden
                  />
                  <span className="truncate text-xsm">{category.name}</span>
                </div>
              ) : (
                <span className="text-xsm text-muted-foreground">-</span>
              );
            },
          },
          {
            id: "purpose",
            header: "Keperluan",
            colClassName: "w-[15rem]",
            cell: (permit) => <span className="block truncate text-xsm">{permit.purpose}</span>,
          },
          {
            id: "out",
            header: "Waktu keluar",
            colClassName: "w-[10.625rem]",
            cell: (permit) => (
              <span className="text-xsm tabular-nums">
                {formatPermitDateTime(permit.planned_out_at)}
              </span>
            ),
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-24",
            cell: (permit) => (
              <div
                className="flex items-center justify-end gap-1"
                onClick={(event) => event.stopPropagation()}
              >
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Setujui ${permit.permit_no}`}
                        disabled={decide.isPending}
                        onClick={() => submit(permit, "approve")}
                      >
                        <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Setujui</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Tolak ${permit.permit_no}`}
                        disabled={decide.isPending}
                        onClick={() => submit(permit, "reject")}
                      >
                        <HugeiconsIcon
                          icon={Cancel01Icon}
                          strokeWidth={2}
                          className="text-destructive"
                        />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Tolak</TooltipContent>
                </Tooltip>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};
