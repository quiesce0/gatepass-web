import type { ReactNode } from "react";

type DashboardSectionProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};

export const DashboardSection = ({
  title,
  description,
  action,
  children,
}: DashboardSectionProps) => (
  <section className="flex h-full min-w-0 flex-col gap-3 rounded-xl border bg-card/95 dark:bg-card/75 p-4 sm:p-5">
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>

      {action}
    </header>

    {children}
  </section>
);
