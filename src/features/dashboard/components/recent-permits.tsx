import { Link } from "@tanstack/react-router";
import { PermitStatusBadge } from "../../permits/components/permit-status-badge";
import { formatDatePreset } from "@/lib/utils/date";
import type { DashboardRecentPermit } from "../types";

export const RecentPermits = ({ permits }: { permits: DashboardRecentPermit[] }) => {
  if (permits.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
        Belum ada izin.
      </p>
    );
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {permits.map((permit) => (
        <li key={permit.id}>
          <Link
            to="/permits/$permitId"
            params={{ permitId: permit.id }}
            className="flex flex-col gap-1.5 px-3 py-2.5 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <div className="min-w-0">
              <p className="truncate text-xsm font-medium tabular-nums">{permit.permit_no}</p>
              <p className="truncate text-tiny text-muted-foreground">
                {permit.requester ?? "-"}
                {permit.planned_out_at
                  ? ` · keluar ${formatDatePreset(permit.planned_out_at, "time")}`
                  : ""}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {permit.category && (
                <span className="flex min-w-0 items-center gap-1.5 text-xs">
                  <span
                    className="size-2.5 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: permit.category.color }}
                    aria-hidden
                  />
                  <span className="truncate">{permit.category.name}</span>
                </span>
              )}

              <PermitStatusBadge status={permit.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
};
