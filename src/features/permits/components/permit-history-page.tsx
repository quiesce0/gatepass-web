import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { DataTable } from "@/components/shared/data-table";
import { OptionSelect } from "@/components/shared/option-select";
import { TableActions } from "@/components/shared/table-actions";
import { Pagination } from "@/components/shared/table-pagination";
import { Input } from "@/components/ui/input";
import { useTableFilters } from "@/hooks/use-table-filters";
import { fromFilterValue } from "@/lib/utils/filter";
import { PERMIT_PAGE_SIZE, PERMIT_STATUS_OPTIONS } from "../constants";
import { permitListQuery } from "../queries";
import type { Permit, PermitHistorySearch, PermitStatus } from "../types";
import { formatPermitDateTime } from "../utils";
import { PermitStatusBadge } from "./permit-status-badge";

const routeApi = getRouteApi("/_authenticated/permits/history");

const ALL = "all";

export const PermitHistoryPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<PermitHistorySearch>({
      search,
      updateSearch: (updater, replace) => navigate({ search: updater, replace }),
      filterKeys: ["q", "status"],
      searchKey: "q",
    });

  const {
    data: permits,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    ...permitListQuery({
      ...search,
      scope: "mine",
      per_page: PERMIT_PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  });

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

      <div className="flex min-w-0 items-center justify-end gap-2 xl:flex-1">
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

        <TableActions
          hasFilter={hasFilter}
          isFetching={isFetching}
          refreshLabel="Refresh riwayat pengajuan"
          onReset={resetFilters}
          onRefresh={() => refetch()}
        />
      </div>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">
          Riwayat Pengajuan
        </h1>
        <p className="text-sm text-muted-foreground">
          Izin yang Anda ajukan atau yang atas nama Anda. Klik baris untuk
          melihat detail.
        </p>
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
            cell: (permit) => {
              const creator = permit.created_by;
              const isProxy =
                creator?.employee_id &&
                creator.employee_id !== permit.requester?.id;

              return (
                <div className="min-w-0">
                  <p className="truncate text-xsm leading-5 font-medium">
                    {permit.requester?.full_name ?? "-"}
                  </p>
                  <p className="truncate text-tiny leading-4 text-muted-foreground">
                    {isProxy
                      ? `Diajukan oleh ${creator.full_name ?? "-"}`
                      : [
                        permit.requester?.employee_number,
                        permit.department?.name,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                  </p>
                </div>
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
        ]}
      />
    </div>
  );
};
