import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  File02Icon,
  Logout01Icon,
} from "@hugeicons/core-free-icons";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DataTable } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/table-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { DashboardSection } from "@/features/dashboard/components/dashboard-section";
import { StatCard } from "@/features/dashboard/components/stat-card";
import { toErrorMessage } from "@/lib/utils/api";
import {
  reportByCategoryQuery,
  reportByDepartmentQuery,
  reportByEmployeeQuery,
  reportSummaryQuery,
  reportTrendQuery,
} from "../queries";
import type { ReportEmployeeRow, ReportSearch } from "../types";

type ReportsSummaryTabProps = {
  search: ReportSearch;
  onPageChange: (page: number) => void;
};

type NumberKey =
  | "total_permits"
  | "approved"
  | "rejected"
  | "pending"
  | "outstanding_count"
  | "overdue_count";

const numberColumn = (
  id: string,
  header: string,
  key: NumberKey,
  colClassName: string,
) => ({
  id,
  header,
  colClassName,
  className: "whitespace-nowrap text-right",
  cell: (row: ReportEmployeeRow) => (
    <span
      className={cn(
        "text-xsm tabular-nums",
        key === "overdue_count" &&
        row[key] > 0 &&
        "font-semibold text-destructive",
      )}
    >
      {row[key]}
    </span>
  ),
});

export const ReportsSummaryTab = ({
  search,
  onPageChange,
}: ReportsSummaryTabProps) => {
  const summary = useQuery({
    ...reportSummaryQuery(search),
    placeholderData: keepPreviousData,
  });

  const trend = useQuery({
    ...reportTrendQuery(search),
    placeholderData: keepPreviousData,
  });

  const byCategory = useQuery({
    ...reportByCategoryQuery(search),
    placeholderData: keepPreviousData,
  });

  const byDepartment = useQuery({
    ...reportByDepartmentQuery(search),
    placeholderData: keepPreviousData,
  });

  const byEmployee = useQuery({
    ...reportByEmployeeQuery(search),
    placeholderData: keepPreviousData,
  });

  if (summary.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
        <Spinner />
        Memuat ringkasan laporan...
      </div>
    );
  }

  if (summary.error || !summary.data) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {toErrorMessage(summary.error)}
        </AlertDescription>
      </Alert>
    );
  }

  const s = summary.data;
  const trendItems = trend.data?.items ?? [];
  const categories = byCategory.data?.items ?? [];
  const departments = byDepartment.data?.items ?? [];
  const employees = byEmployee.data;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard
          label="Total Izin"
          value={s.total_permits}
          hint={`${s.total_items} item barang`}
          icon={File02Icon}
        />

        <StatCard
          label="Disetujui"
          value={s.approved}
          hint={`Ditolak ${s.rejected} · Batal ${s.cancelled}`}
          icon={CheckmarkCircle02Icon}
        />

        <StatCard
          label="Menunggu"
          value={s.pending}
          hint="Belum diputus"
          icon={Clock01Icon}
          tone={s.pending > 0 ? "highlight" : "default"}
        />

        <StatCard
          label="Sudah Keluar"
          value={s.out_count}
          hint={`Sudah kembali ${s.returned_count}`}
          icon={Logout01Icon}
        />

        <StatCard
          label="Belum Kembali"
          value={s.outstanding_count}
          hint={`${s.overdue_count} terlambat`}
          icon={Alert02Icon}
          tone={s.overdue_count > 0 ? "danger" : "default"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <DashboardSection
            title="Tren Izin Barang"
            description={`${s.range.from} s.d. ${s.range.to}`}
          >
            {trendItems.every((item) => item.total === 0) ? (
              <div className="flex h-60 items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center text-xs text-muted-foreground">
                Belum ada izin barang pada rentang ini.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trendItems}
                    margin={{
                      top: 10,
                      right: 8,
                      left: -18,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="reportTrendFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--primary)"
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--primary)"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="period"
                      tickLine={false}
                      axisLine={false}
                      tick={{
                        fontSize: 11,
                        fill: "var(--muted-foreground)",
                      }}
                    />

                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{
                        fontSize: 11,
                        fill: "var(--muted-foreground)",
                      }}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        borderColor: "var(--border)",
                        borderRadius: "0.5rem",
                        fontSize: "0.75rem",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Total"
                      stroke="var(--primary)"
                      strokeWidth={2}
                      fill="url(#reportTrendFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </DashboardSection>
        </div>

        <div className="min-w-0 xl:col-span-4">
          <DashboardSection
            title="Per Kategori Barang"
            description="Jumlah izin per kategori"
          >
            {categories.length === 0 ? (
              <div className="flex h-60 items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center text-xs text-muted-foreground">
                Belum ada data pada rentang ini.
              </div>
            ) : (
              <div
                className="w-full"
                style={{
                  height: Math.max(categories.length * 40, 160),
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categories}
                    layout="vertical"
                    margin={{
                      top: 0,
                      right: 12,
                      left: 0,
                      bottom: 0,
                    }}
                  >
                    <XAxis
                      type="number"
                      hide
                      allowDecimals={false}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={120}
                      tickLine={false}
                      axisLine={false}
                      tick={{
                        fontSize: 12,
                        fill: "var(--foreground)",
                      }}
                    />

                    <Tooltip
                      cursor={{
                        fill: "var(--muted)",
                        opacity: 0.35,
                      }}
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        borderColor: "var(--border)",
                        borderRadius: "0.5rem",
                        fontSize: "0.75rem",
                      }}
                    />

                    <Bar
                      dataKey="total_permits"
                      name="Izin"
                      radius={[0, 6, 6, 0]}
                      barSize={18}
                      shape={(props) => (
                        <Rectangle
                          {...props}
                          fill={
                            categories[props.index]?.color ??
                            "var(--primary)"
                          }
                        />
                      )}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </DashboardSection>
        </div>
      </div>

      <div className="shrink-0">
        <DashboardSection
          title="Per Departemen"
          description="Jumlah izin per departemen"
        >
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {departments.length === 0 ? (
              <p className="col-span-full text-xs text-muted-foreground">
                Belum ada data pada rentang ini.
              </p>
            ) : (
              departments.map((dept) => (
                <div
                  key={dept.department_id}
                  className="min-w-0 rounded-xl border bg-muted/20 p-3"
                >
                  <div className="flex min-w-0 items-center justify-between gap-2">
                    <span
                      className="truncate text-sm font-medium"
                      title={dept.name}
                    >
                      {dept.name}
                    </span>

                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {dept.percentage}%
                    </span>
                  </div>

                  <p className="mt-1 text-xl font-bold tabular-nums">
                    {dept.total_permits}
                  </p>

                  <p className="truncate text-tiny text-muted-foreground">
                    Setuju {dept.approved} · Tolak {dept.rejected}
                    {dept.overdue_count > 0
                      ? ` · Telat ${dept.overdue_count}`
                      : ""}
                  </p>
                </div>
              ))
            )}
          </div>
        </DashboardSection>
      </div>

      <div className="shrink-0">
        <DataTable<ReportEmployeeRow>
          className={cn(
            "min-w-225 table-fixed transition-opacity",
            byEmployee.isFetching &&
            !byEmployee.isLoading &&
            "opacity-70",
          )}
          data={employees?.data ?? []}
          isLoading={byEmployee.isFetching}
          getRowKey={(row) => row.employee_id}
          toolbar={
            <div className="flex min-w-0 items-center justify-between gap-2 p-3">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">
                  Rekap Per Karyawan
                </h2>
                <p className="text-xs text-muted-foreground">
                  Diurutkan dari pengajuan terbanyak.
                </p>
              </div>
            </div>
          }
          footer={
            employees && (
              <Pagination
                meta={{
                  current_page: employees.current_page,
                  last_page: employees.last_page,
                  per_page: employees.per_page,
                  total: employees.total,
                }}
                onPageChange={onPageChange}
              />
            )
          }
          columns={[
            {
              id: "employee",
              header: "Karyawan",
              cell: (row) => (
                <div className="min-w-0">
                  <p
                    className="truncate text-xsm leading-5 font-medium"
                    title={row.full_name}
                  >
                    {row.full_name}
                  </p>

                  <p className="truncate text-tiny leading-4 text-muted-foreground">
                    {[row.employee_number, row.department_name]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              ),
            },
            numberColumn("total", "Total", "total_permits", "w-20"),
            numberColumn("approved", "Disetujui", "approved", "w-24"),
            numberColumn("rejected", "Ditolak", "rejected", "w-20"),
            numberColumn("pending", "Menunggu", "pending", "w-24"),
            numberColumn(
              "outstanding",
              "Belum Kembali",
              "outstanding_count",
              "w-32",
            ),
            numberColumn("overdue", "Terlambat", "overdue_count", "w-24"),
          ]}
        />
      </div>
    </div>
  );
};
