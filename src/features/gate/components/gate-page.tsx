import { FilterRemoveIcon, RefreshIcon, ScanLineIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/table-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { useTableFilters } from "@/hooks/use-table-filters";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toErrorMessage } from "@/lib/utils/api";
import { ACTION_LABELS, GATE_TABS } from "../constants";
import { useGateMutations } from "../hooks/use-gate-mutations";
import { gateListQuery } from "../queries";
import type { GateListParams, GatePermit } from "../types";
import { extractCode } from "../utils";
import { GateScannerDialog } from "./gate-scanner-dialog";

const routeApi = getRouteApi("/_authenticated/permits/verify");

export const GatePage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const isXl = useBreakpoint("xl");
  const tab = search.tab ?? "expected";

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerKey, setScannerKey] = useState(0);

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<GateListParams>({
      search,
      updateSearch: (updater, replace) =>
        navigate({
          search: updater,
          replace,
        }),
      filterKeys: ["q"],
      searchKey: "q",
    });

  const { data, error, isLoading, isFetching, refetch } = useQuery({
    ...gateListQuery(search),
    placeholderData: keepPreviousData,
  });

  const { record } = useGateMutations();

  const openVerify = (token: string) => navigate({ to: "/verify/$token", params: { token } });

  const handleScan = (value: string) => {
    const token = extractCode(value);

    setIsScannerOpen(false);

    if (token) openVerify(token);
  };

  const openScanner = () => {
    setScannerKey((key) => key + 1);
    setIsScannerOpen(true);
  };

  const submit = (permit: GatePermit) => {
    if (!permit.gate.action) return;

    record.mutate({ permitId: permit.id, direction: permit.gate.action });
  };

  const toolbar = (
    <div className={cn("flex min-w-0 flex-col gap-2.5 p-3", isXl && "xl:flex-row xl:items-center")}>
      <Input
        key={inputKey}
        type="search"
        defaultValue={search.q}
        onChange={(event) => onSearch(event.target.value)}
        placeholder="Cari nomor izin"
        aria-label="Cari izin"
        className="w-full min-w-0 xl:max-w-xs"
      />

      <div
        className={cn(
          "grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2",
          isXl && "xl:flex xl:flex-1 xl:items-center xl:justify-end",
        )}
      >
        <Tabs
          value={tab}
          onValueChange={(value) => setParams({ tab: value as GateListParams["tab"] })}
          className="col-span-2 min-w-0"
        >
          <TabsList aria-label="Status verifikasi" className="w-full xl:w-fit">
            {GATE_TABS.map((option) => (
              <TabsTrigger key={option.value} value={option.value} className="text-xsm">
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className={cn("col-span-1 flex items-center justify-end gap-1.5", isXl && "xl:ml-1")}>
          {hasFilter && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={resetFilters}
                    aria-label="Reset filter"
                  >
                    <HugeiconsIcon icon={FilterRemoveIcon} strokeWidth={2} />
                  </Button>
                }
              />
              <TooltipContent side="top">Reset filter</TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  aria-label="Refresh daftar verifikasi"
                >
                  <HugeiconsIcon
                    icon={RefreshIcon}
                    strokeWidth={2}
                    className={isFetching ? "animate-spin" : ""}
                  />
                </Button>
              }
            />
            <TooltipContent side="top">Refresh data</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">Verifikasi</h1>
          <p className="text-sm text-muted-foreground">
            Kelola pencatatan barang keluar dan masuk berdasarkan surat izin.
          </p>
        </div>

        <Button className="w-full sm:w-auto" onClick={openScanner}>
          <HugeiconsIcon icon={ScanLineIcon} strokeWidth={2} />
          Pindai QR
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{toErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      <DataTable<GatePermit>
        className={cn(
          "min-w-225 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={data?.data ?? []}
        isLoading={isFetching}
        getRowKey={(permit) => permit.id}
        toolbar={toolbar}
        onRowClick={(permit) => openVerify(permit.verify_token)}
        footer={
          data && (
            <Pagination
              meta={data.meta}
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
                  Dijadwalkan {formatPermitDateTime(permit.planned_out_at)}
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
                    .join(" · ") || "-"}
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
            id: "time",
            header: tab === "outside" ? "Harus kembali" : "Waktu keluar",
            colClassName: "w-[10.625rem]",
            cell: (permit) => {
              const value = tab === "outside" ? permit.planned_return_at : permit.planned_out_at;

              return (
                <span className="text-xsm tabular-nums">
                  {value ? formatPermitDateTime(value) : "-"}
                </span>
              );
            },
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-36",
            cell: (permit) =>
              permit.gate.action && (
                <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={record.isPending}
                    onClick={() => submit(permit)}
                  >
                    {ACTION_LABELS[permit.gate.action]}
                  </Button>
                </div>
              ),
          },
        ]}
      />

      <GateScannerDialog
        key={scannerKey}
        open={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onScan={handleScan}
      />
    </div>
  );
};
