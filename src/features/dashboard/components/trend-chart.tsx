import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardTrendPoint } from "../types";
import { dayOfMonth, formatShortDate } from "../utils";

type ChartTooltipProps = {
  active?: boolean;
  payload?: Array<{ payload: DashboardTrendPoint }>;
};

const ChartTooltip = ({ active, payload }: ChartTooltipProps) => {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-medium">{formatShortDate(point.date)}</p>
      <p className="mt-0.5 tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">{point.total}</span> izin keluar
      </p>
    </div>
  );
};

export const TrendChart = ({ points }: { points: DashboardTrendPoint[] }) => {
  const total = points.reduce((sum, point) => sum + point.total, 0);

  if (total === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center text-xs text-muted-foreground">
        Belum ada izin dalam {points.length} hari terakhir.
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Tren izin per hari selama ${points.length} hari terakhir, total ${total}`}
      className="h-64 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="dashboardTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={(value: string) => String(dayOfMonth(value))}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={18}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            width={36}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <Tooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1, strokeDasharray: "3 3" }}
            content={<ChartTooltip />}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="url(#dashboardTrendFill)"
            activeDot={{ r: 4, strokeWidth: 0, fill: "var(--primary)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
