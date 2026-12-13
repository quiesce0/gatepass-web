import { cn } from "cn";
import type { DotProps } from "@/types/components/dot";

export const Dot = ({ active = true, className }: DotProps) => {
  if (!active) return null;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative ml-auto inline-flex size-1.5 shrink-0 rounded-full bg-primary",
        "after:absolute after:inset-0 after:rounded-full after:bg-inherit after:content-[''] after:animate-ping",
        "motion-reduce:after:animate-none",
        className,
      )}
    />
  );
};
