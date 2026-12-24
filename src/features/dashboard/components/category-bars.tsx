import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardCategory } from "../types";

type CategoryTooltipProps = {
  active?: boolean;
  payload?: Array<{ payload: DashboardCategory }>;
};

const CategoryTooltip = ({ active, payload }: CategoryTooltipProps) => {
  if (!active || !payload?.length) {
    return null;
  }

  const category = payload[0].payload;

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <div className="flex items-center gap-2">
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: category.color }}
          aria-hidden
        />
        <span className="font-medium">{category.name}</span>
      </div>
      <p className="mt-0.5 tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">{category.total}</span> izin
      </p>
    </div>
  );
};

export const CategoryBars = ({ categories }: { categories: DashboardCategory[] }) => {
  if (categories.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center text-xs text-muted-foreground">
        Belum ada izin barang bulan ini.
      </div>
    );
  }

  const chartHeight = Math.max(categories.length * 40, 160);

  return (
    <div className="w-full" style={{ height: chartHeight }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={categories}
          layout="vertical"
          margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
        >
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={110}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "var(--foreground)" }}
          />
          <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.35 }} content={<CategoryTooltip />} />
          <Bar dataKey="total" radius={[0, 6, 6, 0]} barSize={18}>
            {categories.map((category) => (
              <Cell key={category.id} fill={category.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
