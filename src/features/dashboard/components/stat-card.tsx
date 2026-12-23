import { cn } from "cn";

type StatCardProps = {
  label: string;
  value: number | string;
  hint?: string;
  tone?: "default" | "highlight" | "danger";
  interactive?: boolean;
};

export const StatCard = ({ label, value, hint, tone = "default", interactive }: StatCardProps) => (
  <div
    className={cn(
      "flex h-full min-w-0 flex-col gap-1 rounded-xl border bg-card p-4 transition-colors",
      tone === "highlight" && "border-primary/40 bg-primary/5",
      tone === "danger" && "border-destructive/40 bg-destructive/5",
      interactive && "hover:bg-muted/40",
    )}
  >
    <p className="truncate text-xs text-muted-foreground">{label}</p>

    <p
      className={cn(
        "text-2xl font-semibold tabular-nums",
        tone === "danger" && "text-destructive",
      )}
    >
      {value}
    </p>

    {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
  </div>
);
