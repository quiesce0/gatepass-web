import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { DataTable } from "@/components/shared/data-table";
import { OptionSelect } from "@/components/shared/option-select";
import { TableActions } from "@/components/shared/table-actions";
import { Pagination } from "@/components/shared/table-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTableFilters } from "@/hooks/use-table-filters";
import { fromFilterValue } from "@/lib/utils/filter";
import { PERMIT_PAGE_SIZE, PERMIT_STATUS_OPTIONS } from "../constants";
import { permitListQuery } from "../queries";
import type { Permit, PermitListParams, PermitStatus } from "../types";
import { PERMIT_COLUMNS } from "./permit-columns";

const routeApi = getRouteApi("/_authenticated/permits/");

const ALL = "all";

export const PermitsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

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
  } = useQuery({
    ...permitListQuery({
      ...search,
      per_page: PERMIT_PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  });

  const openDetail = (permit: Permit) =>
    navigate({ to: "/permits/$permitId", params: { permitId: permit.id } });

  const toolbar = (
    <div className="flex min-w-0 flex-col gap-2.5 p-3 xl:flex-row xl:items-center">
      <Input
        key={inputKey}
        type="search"
        defaultValue={search.q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Cari nomor izin"
        aria-label="Cari izin"
        className="w-full min-w-0 xl:max-w-xs"
      />

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] gap-2 xl:flex xl:flex-1 xl:items-center xl:justify-end">
        <OptionSelect
          label="Filter status"
          className="w-full min-w-0 xl:w-40 xl:shrink-0"
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...PERMIT_STATUS_OPTIONS]}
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
          <h1 className="text-lg font-semibold tracking-tight">Izin Keluar</h1>
          <p className="text-sm text-muted-foreground">
            Daftar izin yang Anda ajukan atau yang dapat Anda lihat. Klik baris untuk melihat
            detail.
          </p>
        </div>

        <Button className="w-full sm:w-auto" onClick={() => navigate({ to: "/permits/goods/new" })}>
          Ajukan izin barang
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
              onPageChange={(page) => setParams({ page }, { resetPage: false })}
            />
          )
        }
        columns={PERMIT_COLUMNS}
      />
    </div>
  );
};
