import { cva } from "class-variance-authority";

export const switchVariants = cva(
  [
    "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent",
    "transition-colors outline-none",
    "after:absolute after:-inset-x-3 after:-inset-y-2",
    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
    "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
    "data-unchecked:bg-input dark:data-unchecked:bg-input/80",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
    "group-has-focus-visible/field-label:border-transparent",
    "group-has-focus-visible/field-label:ring-0",
    "dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
  ],
  {
    variants: {
      variant: {
        default: "data-checked:bg-primary",
        secondary: "data-checked:bg-secondary",
        success:
          "data-checked:bg-success focus-visible:border-success focus-visible:ring-success/30",
        warning:
          "data-checked:bg-warning focus-visible:border-warning focus-visible:ring-warning/30",
        destructive:
          "data-checked:bg-destructive focus-visible:border-destructive focus-visible:ring-destructive/30",
      },
      size: {
        sm: "h-3.5 w-6",
        default: "h-[18px] w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export const switchThumbVariants = cva(
  "pointer-events-none block shrink-0 rounded-full bg-background ring-0 dark:data-unchecked:bg-foreground",
  {
    variants: {
      variant: {
        default: "dark:data-checked:bg-primary-foreground",
        secondary: "dark:data-checked:bg-secondary-foreground",
        success: "dark:data-checked:bg-success-foreground",
        warning: "dark:data-checked:bg-warning-foreground",
        destructive: "dark:data-checked:bg-destructive-foreground",
      },
      size: {
        sm: "size-3",
        default: "size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
