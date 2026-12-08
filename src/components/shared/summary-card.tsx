import { cn } from "cn";
import { Card } from "@/components/ui/card";
import type { SummaryCardProps } from "@/types/components/summary-card";
import { cardVariants, valueVariants } from "./variants/summary-card-variants";

export const SummaryCard = ({
  label,
  value,
  description,
  icon,
  tone,
  size,
  className,
}: SummaryCardProps) => {
  return (
    <Card className={cn(cardVariants({ tone, size }), className)}>
      <div className="relative z-10 flex items-start justify-between gap-2">
        <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>

        {icon && (
          <span
            aria-hidden
            className="flex size-5 shrink-0 items-center justify-center rounded bg-(--tone)/10 text-(--tone) [&>svg]:size-3"
          >
            {icon}
          </span>
        )}
      </div>

      <div className="relative z-10 mt-1.5 flex items-baseline gap-2">
        <span className={valueVariants({ size })}>{value}</span>
        {description && (
          <span className="min-w-0 truncate text-tiny text-muted-foreground">{description}</span>
        )}
      </div>
    </Card>
  );
};
