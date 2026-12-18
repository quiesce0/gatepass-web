import type { ComponentProps } from "react";
import {
  Alert02Icon,
  CircleXIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  LoaderCircleIcon,
  MultiplicationSignIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import * as m from "motion/react-m";
import { toast } from "@/lib/toast";
import { toast as toastMotion } from "@/lib/motion";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type ToastItem = ToastPrimitive.Root.Props["toast"];

const TOAST_ICONS: Record<string, IconSvgElement> = {
  success: CheckmarkCircle02Icon,
  info: InformationCircleIcon,
  warning: Alert02Icon,
  error: CircleXIcon,
  loading: LoaderCircleIcon,
};

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />;
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />;
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 z-110 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 outline-none",
        className,
      )}
      {...props}
    />
  );
}

function Toast({
  className,
  children,
  swipeDirection = ["up", "right"],
  ...props
}: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      swipeDirection={swipeDirection}
      className={cn(
        "group/toast pointer-events-auto absolute top-0 right-0 z-[calc(1000-var(--toast-index))] w-full origin-top rounded-lg border bg-background text-foreground shadow-xs transform-gpu outline-none select-none will-change-transform focus-visible:border-ring focus-visible:ring-[0.1875rem] focus-visible:ring-ring/50",
        "[--gap:0.5rem] [--peek:0.5rem] [--exit:1rem] [--enter:1.25rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)+calc(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))] [--stack-y:calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height)))]",
        "h-(--height) transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--stack-y))_scale(var(--scale))] [transition:transform_450ms_cubic-bezier(0.16,1,0.3,1),opacity_300ms_cubic-bezier(0.22,1,0.36,1),height_200ms_cubic-bezier(0.16,1,0.3,1),background-color_300ms_ease-out]",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+0.0625rem)] after:w-full after:content-['']",
        "has-data-behind:not-data-expanded:bg-muted data-behind:not-data-expanded:bg-muted data-expanded:shadow-sm",
        "data-expanded:h-(--toast-height) data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-starting-style:opacity-0 data-starting-style:transform-[translateY(calc(var(--enter)*-1))_scale(0.96)]",
        "data-limited:pointer-events-none data-limited:opacity-0",
        "data-ending-style:opacity-0 data-ending-style:[transition:transform_320ms_cubic-bezier(0.4,0,0.6,1),opacity_240ms_cubic-bezier(0.4,0,1,1),height_200ms_ease]",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--stack-y)-var(--exit)))_scale(calc(var(--scale)*0.96))]",
        "data-expanded:data-ending-style:not-data-swipe-direction:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--offset-y)-var(--exit)))]",
        "data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "motion-reduce:[transition:none] motion-reduce:data-ending-style:[transition:none]",
        className,
      )}
      {...props}
    >
      {children}
    </ToastPrimitive.Root>
  );
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex h-full items-center overflow-hidden px-3 py-2.5 transition-opacity duration-300 ease-out data-behind:pointer-events-none data-behind:opacity-0 data-expanded:pointer-events-auto data-expanded:opacity-100 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

function ToastBody({ className, ...props }: ComponentProps<typeof m.div>) {
  return (
    <m.div
      data-slot="toast-body"
      variants={toastMotion}
      initial="hidden"
      animate="visible"
      className={cn("flex h-full min-w-0 flex-1 items-center gap-2.5", className)}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-xs leading-tight font-medium", className)}
      {...props}
    />
  );
}

function ToastDescription({ className, ...props }: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("line-clamp-2 text-xs leading-snug text-muted-foreground", className)}
      {...props}
    />
  );
}

function ToastAction({
  className,
  render = <Button variant="outline" size="xs" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-xs" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children ?? (
        <HugeiconsIcon
          icon={MultiplicationSignIcon}
          size="14"
          strokeWidth={2.5}
          aria-hidden="true"
        />
      )}
    </ToastPrimitive.Close>
  );
}

function ToastIcon({ type }: { type?: string }) {
  const icon = type ? TOAST_ICONS[type] : undefined;

  if (!icon) return null;

  return (
    <span
      data-slot="toast-icon"
      className={cn(
        "shrink-0 [&_svg]:size-4",
        type === "error" && "text-destructive",
        type === "success" && "text-success",
        type === "loading" && "animate-spin",
      )}
    >
      <HugeiconsIcon icon={icon} size="16" strokeWidth={2} aria-hidden="true" />
    </span>
  );
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();

  return toasts.map((item: ToastItem) => (
    <Toast key={item.id} toast={item}>
      <ToastContent>
        <ToastBody>
          <ToastIcon type={item.type} />

          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastTitle />
            <ToastDescription />
          </div>

          <ToastAction />
          <ToastClose />
        </ToastBody>
      </ToastContent>
    </Toast>
  ));
}

function Toaster({
  children,
  toastManager = toast,
  limit = 3,
  ...props
}: ToastPrimitive.Provider.Props) {
  return (
    <ToastProvider toastManager={toastManager} limit={limit} {...props}>
      {children}

      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  );
}

export {
  Toaster,
  Toast,
  ToastAction,
  ToastBody,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
};
