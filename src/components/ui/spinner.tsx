import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import type { ComponentProps } from "react";

interface SpinnerProps extends Omit<ComponentProps<typeof HugeiconsIcon>, "icon"> {
  icon?: ComponentProps<typeof HugeiconsIcon>["icon"];
}

function Spinner({ className, icon, ...props }: SpinnerProps) {
  return (
    <HugeiconsIcon
      icon={icon || LoaderCircleIcon}
      strokeWidth={2}
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
