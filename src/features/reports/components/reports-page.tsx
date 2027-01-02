import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";
import { DatePicker } from "@/components/shared/date-picker";
import { OptionSelect } from "@/components/shared/option-select";
import { TableActions } from "@/components/shared/table-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { OwnershipStatus, PermitStatus } from "@/features/permits/types";
import { useTableFilters } from "@/hooks/use-table-filters";
import { fromFilterValue } from "@/lib/utils/filter";
import {
  ALL,
  REPORT_DATE_FIELD_OPTIONS,
  REPORT_GROUP_BY_OPTIONS,
  REPORT_OWNERSHIP_OPTIONS,
  REPORT_STATUS_OPTIONS,
  REPORT_TABS,
} from "../constants";
import type { ReportDateField, ReportGroupBy, ReportSearch, ReportTab } from "../types";
import { ExportReportDialog } from "./export-report-dialog";
import { ReportsOutstandingTab } from "./reports-outstanding-tab";
import { ReportsSummaryTab } from "./reports-summary-tab";

const routeApi = getRouteApi("/_authenticated/analytics/reports");

export const ReportsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const queryClient = useQueryClient();
  const isFetching = useIsFetching({ queryKey: ["reports"] }) > 0;
  const tab: ReportTab = search.tab ?? "summary";

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportKey, setExportKey] = useState(0);

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<ReportSearch>({
      search,
      updateSearch: (updater, replace) => navigate({ search: updater, replace }),
      filterKeys: [
        "from",
        "to",
        "date_field",
        "group_by",
        "status",
        "ownership_status",
        "q",
        "overdue_only",
      ],
      searchKey: "q",
    });

  const handleRefresh = () => queryClient.invalidateQueries({ queryKey: ["reports"] });

  const openExportDialog = () => {
    setExportKey((prev) => prev + 1);
    setIsExportOpen(true);
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">Laporan</h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan izin barang, rekap per karyawan, dan daftar barang belum kembali.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            value={tab}
            onValueChange={(value) =>
              setParams({ tab: value === "outstanding" ? "outstanding" : undefined })
            }
          >
            <TabsList>
              {REPORT_TABS.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={openExportDialog}>
            <HugeiconsIcon icon={Download01Icon} size={16} strokeWidth={2} />
            Ekspor
          </Button>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-2.5 rounded-xl border bg-card/95 p-3 dark:bg-card/75 xl:flex-row xl:flex-wrap xl:items-center">
        <Input
          key={inputKey}
          type="search"
          defaultValue={search.q ?? ""}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Cari nomor izin atau nama pemohon"
          aria-label="Cari nomor izin atau nama pemohon"
          className="w-full min-w-0 xl:max-w-xs"
        />

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center xl:flex-1 xl:justify-end">
          <DatePicker
            mode="range"
            from={search.from}
            to={search.to}
            onChange={({ from, to }) => setParams({ from, to })}
            className="col-span-2 w-full min-w-0 sm:w-60 sm:shrink-0"
          />

          <OptionSelect
            label="Filter basis tanggal"
            className="w-full min-w-0 sm:w-40 sm:shrink-0"
            value={search.date_field ?? "planned_out_at"}
            options={REPORT_DATE_FIELD_OPTIONS}
            onChange={(value) =>
              setParams({
                date_field:
                  value === "created_at" || value === "planned_out_at"
                    ? (value as ReportDateField)
                    : undefined,
              })
            }
          />

          <OptionSelect
            label="Filter status"
            className="w-full min-w-0 sm:w-36 sm:shrink-0"
            value={search.status ?? ALL}
            options={REPORT_STATUS_OPTIONS}
            onChange={(value) =>
              setParams({ status: fromFilterValue<PermitStatus>(value) })
            }
          />

          <OptionSelect
            label="Filter kepemilikan"
            className="w-full min-w-0 sm:w-40 sm:shrink-0"
            value={search.ownership_status ?? ALL}
            options={REPORT_OWNERSHIP_OPTIONS}
            onChange={(value) =>
              setParams({ ownership_status: fromFilterValue<OwnershipStatus>(value) })
            }
          />

          {tab === "summary" && (
            <OptionSelect
              label="Filter periode tren"
              className="w-full min-w-0 sm:w-28 sm:shrink-0"
              value={search.group_by ?? "month"}
              options={REPORT_GROUP_BY_OPTIONS}
              onChange={(value) =>
                setParams({
                  group_by:
                    value === "day" || value === "month" || value === "year"
                      ? (value as ReportGroupBy)
                      : undefined,
                })
              }
            />
          )}

          <div className="col-span-2 flex items-center justify-end gap-1.5 sm:col-span-1 sm:ml-1">
            <TableActions
              hasFilter={hasFilter}
              isFetching={isFetching}
              refreshLabel="Refresh laporan"
              onReset={resetFilters}
              onRefresh={handleRefresh}
            />
          </div>
        </div>
      </div>

      {tab === "outstanding" ? (
        <ReportsOutstandingTab
          search={search}
          onOverdueOnlyChange={(value) => setParams({ overdue_only: value || undefined })}
          onPageChange={(page) =>
            setParams({ page: page > 1 ? page : undefined }, { resetPage: false })
          }
        />
      ) : (
        <ReportsSummaryTab
          search={search}
          onPageChange={(page) =>
            setParams({ page: page > 1 ? page : undefined }, { resetPage: false })
          }
        />
      )}

      <ExportReportDialog
        key={`export-report-${exportKey}`}
        open={isExportOpen}
        onOpenChange={setIsExportOpen}
        search={search}
        activeTab={tab}
      />
    </div>
  );
};
