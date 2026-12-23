import type { DashboardCategory } from "../types";

export const CategoryBars = ({ categories }: { categories: DashboardCategory[] }) => {
  if (categories.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
        Belum ada izin barang bulan ini.
      </p>
    );
  }

  const max = Math.max(...categories.map((category) => category.total), 1);

  return (
    <ul className="flex flex-col gap-3">
      {categories.map((category) => (
        <li key={category.id} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-3 shrink-0 rounded-full border border-black/10"
                style={{ backgroundColor: category.color }}
                aria-hidden
              />
              <span className="truncate">{category.name}</span>
            </span>

            <span className="font-medium tabular-nums">{category.total}</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(category.total / max) * 100}%`,
                backgroundColor: category.color,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};
