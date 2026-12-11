import { cva } from "class-variance-authority";

export const sidebarMenuButtonVariants = cva(
  [
    "peer/menu-button group/menu-button flex w-full items-center gap-2",
    "overflow-hidden rounded-md p-2 text-left text-sm",
    "ring-sidebar-ring outline-hidden",
    "transition-[width,height,padding,background-color,color]",
    "duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "group-has-data-[sidebar=menu-action]/menu-item:pr-8",
    "group-data-[collapsible=icon]:size-8!",
    "group-data-[collapsible=icon]:p-2!",
    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
    "focus-visible:ring-2",
    "active:bg-sidebar-accent active:text-sidebar-accent-foreground",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "data-open:hover:bg-sidebar-accent",
    "data-active:bg-foreground/[0.06]",
    "data-active:text-foreground",
    "data-active:ring-1",
    "data-active:ring-inset",
    "data-active:ring-foreground/10",
    "data-active:hover:bg-foreground/[0.09]",
    "data-active:hover:ring-foreground/15",
    "data-active:active:bg-foreground/[0.12]",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    "[&>span:last-child]:truncate",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        outline: [
          "bg-background/50",
          "shadow-[0_0_0_1px_var(--sidebar-border)]",
          "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        ].join(" "),
      },
      size: {
        default: "h-8 text-sm",
        sm: "h-7 text-xs",
        lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
