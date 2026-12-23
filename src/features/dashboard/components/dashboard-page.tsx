import { RefreshIcon } from "@hugeicons/core-free-icons";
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

  const attentionItems = [
    attention?.employees_without_approver
      ? {
          key: "no-approver",
          text: `${attention.employees_without_approver} karyawan belum punya atasan aktif`,
          detail: "Mereka belum dapat mengajukan izin.",
          link: true,
        }
      : null,
    attention?.override_needed
      ? {
          key: "override",
          text: `${attention.override_needed} izin menunggu override admin`,
          detail: "Tahap atasan tidak memiliki penyetuju.",
          link: false,
        }
      : null,
  ].filter((item) => item !== null);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan izin keluar. Diperbarui {formatDatePreset(data.generated_at, "dateTime")}
            .{" "}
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
            Ajukan izin barang
          </Button>
        </div>
      </div>

      {approvals.total > 0 && (
        <div className="flex flex-col gap-2 rounded-xl border border-primary/40 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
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
            className="w-full sm:w-auto"
            onClick={() => goTo({ to: "/permits", search: { status: "PENDING" } })}
          >
            Lihat izin menunggu
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link
          to="/permits"
          search={{ status: "PENDING" }}
          className="block rounded-xl focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard
            label="Menunggu persetujuan"
            value={summary.pending}
            hint="Semua waktu"
            interactive
          />
        </Link>

        <StatCard
          label="Dibuat bulan ini"
          value={summary.created_this_month}
          hint={`Ditolak ${summary.rejected_this_month} · Dibatalkan ${summary.cancelled_this_month}`}
        />

        <Link
          to="/permits"
          search={{ status: "APPROVED" }}
          className="block rounded-xl focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <StatCard label="Disetujui bulan ini" value={summary.approved_this_month} interactive />
        </Link>

        <StatCard
          label="Keluar hari ini"
          value={summary.approved_out_today}
          hint="Disetujui, jadwal hari ini"
        />
      </div>

      {gate && <GatePanel gate={gate} />}

      {attentionItems.length > 0 && (
        <DashboardSection title="Perlu dibereskan">
          <ul className="flex flex-col divide-y rounded-lg border">
            {attentionItems.map((item) => {
              const content = (
                <>
                  <span className="text-xsm font-medium">{item.text}</span>
                  <span className="text-tiny text-muted-foreground">{item.detail}</span>
                </>
              );

              return (
                <li key={item.key}>
                  {item.link ? (
                    <Link
                      to="/master/employees"
                      search={{ without_approver: true }}
                      className="flex flex-col gap-0.5 px-3 py-2.5 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none"
                    >
                      {content}
                    </Link>
                  ) : (
                    <div className="flex flex-col gap-0.5 px-3 py-2.5">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </DashboardSection>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <DashboardSection title="Izin per hari" description={`${trend.length} hari terakhir`}>
            <TrendChart points={trend} />
          </DashboardSection>
        </div>

        <div className="min-w-0 lg:col-span-2">
          <DashboardSection title="Kategori bulan ini" description="Izin barang terbanyak">
            <CategoryBars categories={by_category} />
          </DashboardSection>
        </div>
      </div>

      <DashboardSection
        title="Izin terbaru"
        action={
          <Button variant="ghost" size="sm" onClick={() => goTo({ to: "/permits" })}>
            Lihat semua
          </Button>
        }
      >
        <RecentPermits permits={recent} />
      </DashboardSection>
    </div>
  );
};
