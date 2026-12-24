import {
  Add01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  File02Icon,
  Logout01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toErrorMessage } from "@/lib/utils/api";
import { formatDatePreset } from "@/lib/utils/date";
import { dashboardQuery } from "../queries";
import { AttentionPanel } from "./attention-panel";
import { CategoryBars } from "./category-bars";
import { DashboardSection } from "./dashboard-section";
import { GatePanel } from "./gate-panel";
import { RecentPermits } from "./recent-permits";
import { StatCard } from "./stat-card";
import { TrendChart } from "./trend-chart";

export const DashboardPage = () => {
  const goTo = useNavigate();
  const { data, isLoading, isFetching, error, refetch } = useQuery(dashboardQuery());

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
        <Spinner />
        Memuat dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <AlertDescription>{toErrorMessage(error)}</AlertDescription>
        </Alert>

        <Button variant="outline" onClick={() => refetch()}>
          Coba lagi
        </Button>
      </div>
    );
  }

  const { summary, approvals, gate, attention, by_category, trend, recent } = data;
  const hasAttention =
    Boolean(attention?.employees_without_approver) || Boolean(attention?.override_needed);

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-xs text-muted-foreground">
            Ringkasan izin barang · Diperbarui {formatDatePreset(data.generated_at, "dateTime")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  aria-label="Refresh dashboard"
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

          <Button className="flex-1 sm:flex-none" onClick={() => goTo({ to: "/permits/create" })}>
            <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={2} />
            Ajukan izin
          </Button>
        </div>
      </header>

      {/* Compact Actionable Strip */}
      {(approvals.total > 0 || hasAttention) && (
        <div className="flex flex-col gap-2">
          {approvals.total > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/40 bg-primary/5 px-4 py-3 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {approvals.total} izin menunggu persetujuan Anda
                </p>
                <p className="text-xs text-muted-foreground">
                  {[
                    approvals.department > 0 && `${approvals.department} tahap atasan`,
                    approvals.hr > 0 && `${approvals.hr} tahap HR`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full shrink-0 sm:w-auto"
                onClick={() => goTo({ to: "/permits", search: { status: "PENDING" } })}
              >
                Lihat izin menunggu
              </Button>
            </div>
          )}

          {attention && <AttentionPanel attention={attention} />}
        </div>
      )}

      {/* KPI Overview */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          to="/permits"
          search={{ status: "PENDING" }}
          className="block rounded-2xl focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard
            label="Menunggu persetujuan"
            value={summary.pending}
            hint="Semua waktu"
            icon={Clock01Icon}
            tone={summary.pending > 0 ? "highlight" : "default"}
            interactive
          />
        </Link>

        <StatCard
          label="Dibuat bulan ini"
          value={summary.created_this_month}
          hint={`Ditolak ${summary.rejected_this_month} · Batal ${summary.cancelled_this_month}`}
          icon={File02Icon}
        />

        <Link
          to="/permits"
          search={{ status: "APPROVED" }}
          className="block rounded-2xl focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard
            label="Disetujui bulan ini"
            value={summary.approved_this_month}
            hint="Bulan berjalan"
            icon={CheckmarkCircle02Icon}
            interactive
          />
        </Link>

        <StatCard
          label="Jadwal keluar hari ini"
          value={summary.approved_out_today}
          hint="Sudah disetujui"
          icon={Logout01Icon}
        />
      </div>

      {/* Analytics Row: Trend (8) + Categories (4) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <DashboardSection title="Tren pengajuan" description={`${trend.length} hari terakhir`}>
            <TrendChart points={trend} />
          </DashboardSection>
        </div>

        <div className="min-w-0 xl:col-span-4">
          <DashboardSection title="Kategori terbanyak" description="Pengajuan bulan ini">
            <CategoryBars categories={by_category} />
          </DashboardSection>
        </div>
      </div>

      {/* Operations Row: Recent Permits (7) + Gate (5) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className={gate ? "min-w-0 xl:col-span-7" : "min-w-0 xl:col-span-12"}>
          <DashboardSection
            title="Pengajuan terbaru"
            action={
              <Button variant="ghost" size="sm" onClick={() => goTo({ to: "/permits" })}>
                Lihat semua
              </Button>
            }
          >
            <RecentPermits permits={recent} />
          </DashboardSection>
        </div>

        {gate && (
          <div className="min-w-0 xl:col-span-5">
            <GatePanel gate={gate} />
          </div>
        )}
      </div>
    </div>
  );
};
