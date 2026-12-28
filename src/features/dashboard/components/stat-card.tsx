import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "cn";

type StatCardProps = {
  label: string;
  value: number | string;
  hint?: string;
  icon?: IconSvgElement;
  tone?: "default" | "highlight" | "danger";
  interactive?: boolean;
};

export const StatCard = ({
  label,
  value,
  hint,
  icon,
  tone = "default",
  interactive,
}: StatCardProps) => (
  <div
    className={cn(
      "flex h-full min-w-0 flex-col justify-between gap-3 rounded-2xl border bg-card/95 dark:bg-card/75 p-4 transition-all",
      tone === "highlight" && "border-primary/40 bg-primary/5",
      tone === "danger" && "border-destructive/40 bg-destructive/5",
      interactive && "hover:border-primary/50 hover:bg-muted/30",
    )}
  >
    <div className="flex items-center justify-between gap-2">
      <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
      {icon && (
        <span
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground",
            tone === "highlight" && "bg-primary/15 text-primary",
            tone === "danger" && "bg-destructive/15 text-destructive",
          )}
        >
          <HugeiconsIcon icon={icon} size={15} strokeWidth={2} />
        </span>
      )}
    </div>

    <div className="min-w-0">
      <p
        className={cn(
          "text-2xl font-bold tracking-tight tabular-nums",
          tone === "danger" && "text-destructive",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>}
    </div>
  </div>
);
