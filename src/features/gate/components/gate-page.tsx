import { ScanLineIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { TableActions } from "@/components/shared/table-actions";
import { Pagination } from "@/components/shared/table-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toErrorMessage } from "@/lib/utils/api";
import { ACTION_LABELS, GATE_TABS } from "../constants";
import { useGateMutations } from "../hooks/use-gate-mutations";
import { gateListQuery } from "../queries";
import type { GatePermit } from "../types";
import { extractCode } from "../utils";
import { GatePermitDialog } from "./gate-permit-dialog";
import { GateScannerDialog } from "./gate-scanner-dialog";

const routeApi = getRouteApi("/_authenticated/permits/verify");

export const GatePage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const tab = search.tab ?? "expected";

  const [code, setCode] = useState("");
  const [selected, setSelected] = useState<GatePermit | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerKey, setScannerKey] = useState(0);

  const { data, error, isLoading, isFetching, refetch } = useQuery({
    ...gateListQuery(search),
    placeholderData: keepPreviousData,
  });

  const { lookup, record } = useGateMutations();

  const check = (value: string) => {
    const found = extractCode(value);

    if (!found || lookup.isPending) return;

    lookup.mutate(found, {
      onSuccess: (response) => {
        setSelected(response.data);
        setCode("");
      },
    });
  };

  const handleScan = (value: string) => {
    setIsScannerOpen(false);
    check(value);
  };

  const openScanner = () => {
    setScannerKey((key) => key + 1);
    setIsScannerOpen(true);
  };

  const submit = (permit: GatePermit) => {
    if (!permit.gate.action) return;

    record.mutate(
      { permitId: permit.id, direction: permit.gate.action },
      { onSuccess: () => setSelected(null) },
    );
  };

  const toolbar = (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 p-3">
      <div className="flex gap-2">
        {GATE_TABS.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={tab === option.value ? "default" : "outline"}
            onClick={() => navigate({ search: { tab: option.value } })}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <TableActions
        hasFilter={false}
        isFetching={isFetching}
        refreshLabel="Refresh daftar verifikasi"
        onReset={() => {}}
        onRefresh={() => refetch()}
      />
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">Verifikasi</h1>
        <p className="text-sm text-muted-foreground">
          Pindai QR atau ketik nomor izin, lalu cocokkan barangnya.
        </p>
      </div>

      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          check(code);
        }}
      >
        <Input
          autoFocus
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Nomor izin, contoh IB/2026/12/0001"
          aria-label="Nomor izin"
          className="sm:max-w-sm"
        />
        <Button type="submit" disabled={lookup.isPending || !code.trim()}>
          Cek izin
        </Button>
        <Button type="button" variant="outline" onClick={openScanner}>
          <HugeiconsIcon icon={ScanLineIcon} strokeWidth={2} />
          Pindai QR
        </Button>
      </form>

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
        isLoading={isLoading}
        getRowKey={(permit) => permit.id}
        toolbar={toolbar}
        onRowClick={setSelected}
        footer={
          data && (
            <Pagination
              meta={data.meta}
              onPageChange={(page) => navigate({ search: { tab, page } })}
            />
          )
        }
        columns={[
          {
            id: "permit_no",
            header: "No. izin",
            colClassName: "w-[11.875rem]",
            cell: (permit) => (
              <span className="font-mono text-xsm font-medium">{permit.permit_no}</span>
            ),
          },
          {
            id: "requester",
            header: "Pemohon",
            colClassName: "w-[13.75rem]",
            cell: (permit) => (
              <div className="min-w-0">
                <p className="truncate text-xsm font-medium">
                  {permit.requester?.full_name ?? "-"}
                </p>
                <p className="truncate text-tiny text-muted-foreground">
                  {permit.department?.name}
                </p>
              </div>
            ),
          },
          {
            id: "category",
            header: "Kategori",
            colClassName: "w-[12.5rem]",
            cell: (permit) => (
              <span className="block truncate text-xsm">{permit.goods?.category?.name ?? "-"}</span>
            ),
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
                  <Button size="sm" disabled={record.isPending} onClick={() => submit(permit)}>
                    {ACTION_LABELS[permit.gate.action]}
                  </Button>
                </div>
              ),
          },
        ]}
      />

      <GatePermitDialog
        permit={selected}
        isPending={record.isPending}
        onClose={() => setSelected(null)}
        onRecord={submit}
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
