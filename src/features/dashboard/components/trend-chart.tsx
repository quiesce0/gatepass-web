import type { DashboardTrendPoint } from "../types";
import { dayOfMonth, formatShortDate } from "../utils";

export const TrendChart = ({ points }: { points: DashboardTrendPoint[] }) => {
  const max = Math.max(...points.map((point) => point.total), 1);
  const total = points.reduce((sum, point) => sum + point.total, 0);

  if (total === 0) {
    return (
      <p className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
        Belum ada izin dalam {points.length} hari terakhir.
      </p>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Izin per hari selama ${points.length} hari terakhir, total ${total}`}
      className="flex flex-col gap-1"
    >
      <div className="flex h-36 items-end gap-1">
        {points.map((point) => (
          <div
            key={point.date}
            title={`${formatShortDate(point.date)}: ${point.total} izin`}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
          >
            {point.total > 0 && (
              <span className="text-tiny tabular-nums text-muted-foreground">{point.total}</span>
            )}

            <div
              className={point.total > 0 ? "w-full rounded-t bg-primary/80" : "w-full bg-muted"}
              style={{ height: point.total > 0 ? `${Math.max((point.total / max) * 85, 4)}%` : "2px" }}
            />
          </div>
        ))}
      </div>

      <div className="flex gap-1 text-tiny tabular-nums text-muted-foreground">
        {points.map((point, index) => (
          <span key={point.date} className="min-w-0 flex-1 text-center">
            {index % 2 === points.length % 2 ? dayOfMonth(point.date) : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
