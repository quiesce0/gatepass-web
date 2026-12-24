import { cn } from "cn";
import { formatDatePreset } from "@/lib/utils/date";
import type { DashboardGate } from "../types";
import { DashboardSection } from "./dashboard-section";

export const GatePanel = ({ gate }: { gate: DashboardGate }) => (
  <DashboardSection title="Aktivitas hari ini" description="Pantauan barang keluar & kembali">
    <div className="grid grid-cols-3 divide-x rounded-xl border bg-muted/20">
      <div className="flex flex-col gap-0.5 p-3">
        <span className="text-xs text-muted-foreground">Akan keluar</span>
        <span className="text-xl font-bold tabular-nums">{gate.expected_out_today}</span>
      </div>

      <div className="flex flex-col gap-0.5 p-3">
        <span className="text-xs text-muted-foreground">Di luar</span>
        <span className="text-xl font-bold tabular-nums">{gate.outside_now}</span>
      </div>

      <div className="flex flex-col gap-0.5 p-3">
        <span className="text-xs text-muted-foreground">Terlambat</span>
        <span
          className={cn(
            "text-xl font-bold tabular-nums",
            gate.overdue_return > 0 && "text-destructive",
          )}
        >
          {gate.overdue_return}
        </span>
      </div>
    </div>

    {gate.outside_list.length > 0 ? (
      <ul className="flex flex-col divide-y rounded-xl border">
        {gate.outside_list.map((permit) => (
          <li
            key={permit.id}
            className="flex flex-col gap-0.5 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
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
    ) : (
      <p className="rounded-xl border border-dashed bg-muted/10 p-4 text-center text-xs text-muted-foreground">
        Tidak ada barang yang sedang di luar.
      </p>
    )}
  </DashboardSection>
);
