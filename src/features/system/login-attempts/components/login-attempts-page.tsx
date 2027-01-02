import {
  CheckmarkCircle02Icon,
  Download01Icon,
  SecurityBlockIcon,
  Shield01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { UAParser } from "ua-parser-js";
import { DataTable } from "@/components/shared/data-table";
import { DatePicker } from "@/components/shared/date-picker";
import { OptionSelect } from "@/components/shared/option-select";
import { TableActions } from "@/components/shared/table-actions";
import { Pagination } from "@/components/shared/table-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { StatCard } from "@/features/dashboard/components/stat-card";
import { formatPermitDateTime } from "@/features/permits/utils";
import { useTableFilters } from "@/hooks/use-table-filters";
import { toErrorMessage } from "@/lib/utils/api";
import { fromFilterValue } from "@/lib/utils/filter";
import {
  ALL,
  FAILURE_REASON_LABELS,
  FAILURE_REASON_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from "../constants";
import { loginAttemptsQuery } from "../queries";
import { loginAttemptService } from "../services";
import type {
  LoginAttempt,
  LoginAttemptReason,
  LoginAttemptSearch,
  LoginAttemptSort,
  LoginAttemptStatus,
} from "../types";

const routeApi = getRouteApi("/_authenticated/system/login-attempts");

const formatDevice = (ua: string | null): string => {
  if (!ua) return "-";

  const parsed = new UAParser(ua).getResult();
  const browser = parsed.browser.name;
  const os = parsed.os.name;

  if (browser && os) return `${browser} · ${os}`;
  if (browser || os) return browser ?? os ?? ua;

  return ua;
};

export const LoginAttemptsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<LoginAttemptSearch>({
      search,
      updateSearch: (updater, replace) => navigate({ search: updater, replace }),
      filterKeys: ["q", "status", "failure_reason", "from", "to", "sort"],
      searchKey: "q",
    });

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    ...loginAttemptsQuery(search),
    placeholderData: keepPreviousData,
  });

  const handleExport = async () => {
    setIsExporting(true);
    setExportError(null);

    try {
      await loginAttemptService.exportCsv(search);
    } catch (err) {
      setExportError(toErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  };

  const summary = data?.summary;

  const toolbar = (
    <div className="flex min-w-0 flex-col gap-2.5 p-3 xl:flex-row xl:flex-wrap xl:items-center">
      <Input
        key={inputKey}
        type="search"
        defaultValue={search.q ?? ""}
        onChange={(event) => onSearch(event.target.value)}
        placeholder="Cari NIK atau alamat IP"
        aria-label="Cari NIK atau alamat IP"
        className="w-full min-w-0 xl:max-w-xs"
      />

      <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center xl:flex-1 xl:justify-end">
        <DatePicker
          mode="range"
          from={search.from}
          to={search.to}
          onChange={({ from, to }) => setParams({ from, to })}
          className="col-span-2 w-full min-w-0 sm:w-56 sm:shrink-0"
        />

        <OptionSelect
          label="Filter status"
          className="w-full min-w-0 sm:w-36 sm:shrink-0"
          value={search.status ?? ALL}
          options={STATUS_OPTIONS}
          onChange={(value) => setParams({ status: fromFilterValue<LoginAttemptStatus>(value) })}
        />

        <OptionSelect
          label="Filter alasan gagal"
          className="w-full min-w-0 sm:w-44 sm:shrink-0"
          value={search.failure_reason ?? ALL}
          options={FAILURE_REASON_OPTIONS}
          onChange={(value) =>
            setParams({ failure_reason: fromFilterValue<LoginAttemptReason>(value) })
          }
        />

        <OptionSelect
          label="Urutkan"
          className="w-full min-w-0 sm:w-32 sm:shrink-0"
          value={search.sort ?? "newest"}
          options={SORT_OPTIONS}
          onChange={(value) =>
            setParams({ sort: value === "newest" ? undefined : (value as LoginAttemptSort) })
          }
        />

        <div className="col-span-2 flex items-center justify-end gap-1.5 sm:col-span-1 sm:ml-1">
          <TableActions
            hasFilter={hasFilter}
            isFetching={isFetching}
            refreshLabel="Refresh percobaan login"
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
          <h1 className="text-lg font-semibold tracking-tight">Percobaan Login</h1>
          <p className="text-sm text-muted-foreground">
            Catatan percobaan masuk akun beserta alamat IP dan perangkat.
          </p>
        </div>

        <Button
          variant="outline"
          className="w-full sm:w-auto"
          disabled={isExporting}
          onClick={handleExport}
        >
          {isExporting ? (
            <Spinner />
          ) : (
            <HugeiconsIcon icon={Download01Icon} size={16} strokeWidth={2} />
          )}
          {isExporting ? "Mengunduh..." : "Ekspor CSV"}
        </Button>
      </div>

      {(error || exportError) && (
        <Alert variant="destructive">
          <AlertDescription>{exportError ?? toErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      {summary && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total" value={summary.total} icon={Shield01Icon} />
          <StatCard label="Berhasil" value={summary.success} icon={CheckmarkCircle02Icon} />
          <StatCard
            label="Gagal"
            value={summary.failed}
            icon={SecurityBlockIcon}
            tone={summary.failed > 0 ? "danger" : "default"}
          />
          <StatCard label="Pengguna Unik" value={summary.unique_users} icon={UserMultiple02Icon} />
        </div>
      )}

      <DataTable<LoginAttempt>
        className={cn(
          "min-w-225 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={data?.data ?? []}
        isLoading={isFetching}
        getRowKey={(row) => row.id}
        toolbar={toolbar}
        footer={
          data && (
            <Pagination
              meta={data.meta}
              onPageChange={(page) =>
                setParams({ page: page > 1 ? page : undefined }, { resetPage: false })
              }
            />
          )
        }
        columns={[
          {
            id: "attempted_at",
            header: "Waktu",
            colClassName: "w-40",
            cell: (row) => (
              <span className="text-xsm tabular-nums">
                {formatPermitDateTime(row.attempted_at)}
              </span>
            ),
          },
          {
            id: "identifier",
            header: "NIK / Pengguna",
            colClassName: "w-56",
            cell: (row) => (
              <div className="min-w-0">
                <p className="truncate font-mono text-xsm leading-5 font-medium tabular-nums">
                  {row.identifier}
                </p>
                <p className="truncate text-tiny leading-4 text-muted-foreground">
                  {row.user_name ?? "Akun tidak dikenal"}
                </p>
              </div>
            ),
          },
          {
            id: "status",
            header: "Status",
            colClassName: "w-28",
            cell: (row) =>
              row.is_success ? (
                <Badge variant="success">Berhasil</Badge>
              ) : (
                <Badge variant="destructive">Gagal</Badge>
              ),
          },
          {
            id: "failure_reason",
            header: "Alasan",
            colClassName: "w-44",
            cell: (row) => (
              <span className="truncate text-xsm text-muted-foreground">
                {row.failure_reason ? FAILURE_REASON_LABELS[row.failure_reason] : "-"}
              </span>
            ),
          },
          {
            id: "ip_address",
            header: "Alamat IP",
            colClassName: "w-36",
            cell: (row) => (
              <span className="font-mono text-xsm tabular-nums">{row.ip_address}</span>
            ),
          },
          {
            id: "device",
            header: "Perangkat",
            cell: (row) => (
              <p
                className="truncate text-xsm text-muted-foreground"
                title={row.user_agent ?? undefined}
              >
                {formatDevice(row.user_agent)}
              </p>
            ),
          },
        ]}
      />
    </div>
  );
};
