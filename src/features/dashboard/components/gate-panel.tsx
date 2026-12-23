import { cn } from "cn";
import { formatDatePreset } from "@/lib/utils/date";
import type { DashboardGate } from "../types";
import { DashboardSection } from "./dashboard-section";
import { StatCard } from "./stat-card";

export const GatePanel = ({ gate }: { gate: DashboardGate }) => (
  <DashboardSection title="Gerbang hari ini" description="Berdasarkan catatan keluar dan kembali.">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <StatCard
        label="Akan keluar hari ini"
        value={gate.expected_out_today}
        hint="Disetujui, belum keluar"
      />
      <StatCard
        label="Sedang di luar"
        value={gate.outside_now}
        hint="Sudah keluar, belum kembali"
      />
      <StatCard
        label="Terlambat kembali"
        value={gate.overdue_return}
        tone={gate.overdue_return > 0 ? "danger" : "default"}
        hint="Melewati waktu kembali"
      />
    </div>

    {gate.outside_list.length > 0 && (
      <ul className="flex flex-col divide-y rounded-lg border">
        {gate.outside_list.map((permit) => (
          <li
            key={permit.id}
            className="flex flex-col gap-0.5 px-3 py-2 text-xs sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="min-w-0 truncate">
              <span className="font-medium tabular-nums">{permit.permit_no}</span>
              <span className="text-muted-foreground"> · {permit.requester ?? "-"}</span>
            </span>

            <span
              className={cn(
                "shrink-0 tabular-nums",
                permit.is_overdue ? "font-medium text-destructive" : "text-muted-foreground",
              )}
            >
              {permit.planned_return_at
                ? `${permit.is_overdue ? "Terlambat, " : "Kembali "}${formatDatePreset(permit.planned_return_at, "time")}`
                : "Tanpa waktu kembali"}
            </span>
          </li>
        ))}
      </ul>
    )}
  </DashboardSection>
);
