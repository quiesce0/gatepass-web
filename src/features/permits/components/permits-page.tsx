import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { LoaderCircleIcon, MailSend01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DataTable } from "@/components/shared/data-table";
import { OptionSelect } from "@/components/shared/option-select";
import { TableActions } from "@/components/shared/table-actions";
import { Pagination } from "@/components/shared/table-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTableFilters } from "@/hooks/use-table-filters";
import { fromFilterValue } from "@/lib/utils/filter";
import { PERMIT_PAGE_SIZE, PERMIT_STATUS_OPTIONS } from "../constants";
import { usePermitMutations } from "../hooks/use-permit-mutations";
import { permitListQuery } from "../queries";
import type { Permit, PermitListParams, PermitStatus } from "../types";
import { formatPermitDateTime } from "../utils";
import { PermitStatusBadge } from "./permit-status-badge";
import { PrintPermitButton } from "./print-permit-button";

const routeApi = getRouteApi("/_authenticated/permits/");

const ALL = "all";

export const PermitsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { resendEmail } = usePermitMutations();

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<PermitListParams>({
      search,
      updateSearch: (updater, replace) =>
        navigate({
          search: updater,
          replace,
        }),
      filterKeys: ["q", "status"],
      searchKey: "q",
    });

  const {
    data: permits,
    isLoading,
    isFetching,
    refetch,
  } = useQuery(
    permitListQuery({
      ...search,
      per_page: PERMIT_PAGE_SIZE,
    }),
  );

  const openDetail = (permit: Permit) =>
    navigate({
      to: "/permits/$permitId",
      params: { permitId: permit.id },
    });

  const toolbar = (
    <div className="flex min-w-0 flex-col gap-2.5 p-3 xl:flex-row xl:items-center">
      <Input
        key={inputKey}
        type="search"
        defaultValue={search.q}
        onChange={(event) => onSearch(event.target.value)}
        placeholder="Cari nomor izin atau nama pemohon"
        aria-label="Cari nomor izin atau nama pemohon"
        className="w-full min-w-0 xl:max-w-sm"
      />

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] gap-2 xl:flex xl:flex-1 xl:items-center xl:justify-end">
        <OptionSelect
          label="Filter status"
          className="w-full min-w-0 xl:w-40 xl:shrink-0"
          value={search.status ?? ALL}
          options={[
            { value: ALL, label: "Semua status" },
            ...PERMIT_STATUS_OPTIONS,
          ]}
          onChange={(value) =>
            setParams({
              status: fromFilterValue<PermitStatus>(value),
            })
          }
        />

        <div className="col-span-2 flex items-center justify-end gap-1.5 xl:col-span-1 xl:ml-1">
          <TableActions
            hasFilter={hasFilter}
            isFetching={isFetching}
            refreshLabel="Refresh daftar izin"
            onReset={resetFilters}
            onRefresh={() => refetch()}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">
            Semua Pengajuan
          </h1>
          <p className="text-sm text-muted-foreground">
            Daftar seluruh izin yang telah dibuat. Klik baris untuk melihat detail.
          </p>
        </div>

        <Button
          className="w-full sm:w-auto"
          onClick={() => navigate({ to: "/permits/create" })}
        >
          Ajukan izin
        </Button>
      </div>

      <DataTable<Permit>
        className={cn(
          "min-w-225 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={permits?.data ?? []}
        isLoading={isFetching}
        getRowKey={(permit) => permit.id}
        toolbar={toolbar}
        onRowClick={openDetail}
        footer={
          permits && (
            <Pagination
              meta={permits.meta}
              onPageChange={(page) =>
                setParams({ page }, { resetPage: false })
              }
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
                  {[
                    permit.requester?.employee_number,
                    permit.department?.name,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            ),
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
            id: "status",
            header: "Status",
            colClassName: "w-32",
            cell: (permit) => (
              <PermitStatusBadge status={permit.status} />
            ),
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-16",
            cell: (permit) =>
              (permit.verify_token || permit.status === "PENDING") && (
                <div
                  className="flex justify-end gap-1"
                  onClick={(event) => event.stopPropagation()}
                >
                  {permit.status === "PENDING" && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Kirim ulang email approval"
                            disabled={resendEmail.isPending}
                            onClick={() => resendEmail.mutate(permit.id)}
                          >
                            <HugeiconsIcon
                              icon={
                                resendEmail.isPending
                                  ? LoaderCircleIcon
                                  : MailSend01Icon
                              }
                              strokeWidth={2}
                              className={
                                resendEmail.isPending
                                  ? "animate-spin"
                                  : undefined
                              }
                            />
                          </Button>
                        }
                      />
                      <TooltipContent>
                        Kirim ulang email
                      </TooltipContent>
                    </Tooltip>
                  )}

                  {permit.verify_token && (
                    <PrintPermitButton
                      permitId={permit.id}
                      token={permit.verify_token}
                      permitNo={permit.permit_no}
                    />
                  )}
                </div>
              ),
          },
        ]}
      />
    </div>
  );
};
