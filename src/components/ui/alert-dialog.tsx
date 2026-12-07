import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import type { AlertDialogRootActions } from "@base-ui/react/alert-dialog";
import * as m from "motion/react-m";
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { backdrop, dialog } from "@/lib/motion";
import { cn } from "cn";

type OnOpenChange = NonNullable<ComponentProps<typeof AlertDialogPrimitive.Root>["onOpenChange"]>;

type AlertDialogContextValue = {
  open: boolean;
  actionsRef: React.RefObject<AlertDialogRootActions | null>;
};

const AlertDialogContext = createContext<AlertDialogContextValue | null>(null);

function useAlertDialogContext() {
  const context = useContext(AlertDialogContext);

  if (!context) {
    throw new Error("AlertDialogOverlay and AlertDialogContent must be used within <AlertDialog>");
  }

  return context;
}

type AlertDialogProps = Omit<
  ComponentProps<typeof AlertDialogPrimitive.Root>,
  "open" | "defaultOpen" | "onOpenChange" | "actionsRef"
> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OnOpenChange;
  children: ReactNode;
};

function AlertDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: AlertDialogProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const actionsRef = useRef<AlertDialogRootActions | null>(null);
  const open = controlledOpen ?? internalOpen;

  const handleOpenChange: OnOpenChange = (nextOpen, eventDetails) => {
    if (!nextOpen) {
      eventDetails.preventUnmountOnClose();
    }

    setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen, eventDetails);
  };

  return (
    <AlertDialogContext.Provider value={{ open, actionsRef }}>
      <AlertDialogPrimitive.Root
        {...props}
        open={open}
        actionsRef={actionsRef}
        onOpenChange={handleOpenChange}
      >
        {children}
      </AlertDialogPrimitive.Root>
    </AlertDialogContext.Provider>
  );
}

function AlertDialogTrigger({ ...props }: ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

function AlertDialogPortal({ ...props }: ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />;
}

function AlertDialogOverlay({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Backdrop>) {
  const { open } = useAlertDialogContext();

  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      render={<m.div variants={backdrop} initial="hidden" animate={open ? "visible" : "exit"} />}
      className={cn(
        "fixed inset-0 isolate z-50 bg-foreground/20 supports-backdrop-filter:backdrop-blur-xs",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogContent({
  className,
  children,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Popup>) {
  const { open, actionsRef } = useAlertDialogContext();

  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        render={
          <m.div
            variants={dialog}
            initial="hidden"
            animate={open ? "visible" : "exit"}
            onAnimationComplete={(definition) => {
              if (definition === "exit" && !open) {
                actionsRef.current?.unmount();
              }
            }}
          />
        }
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-background p-6 shadow-lg outline-none",
          className,
        )}
        {...props}
      >
        {children}
      </AlertDialogPrimitive.Popup>
    </AlertDialogPortal>
  );
}

function AlertDialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  );
}

function AlertDialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function AlertDialogMedia({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "mb-2 flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function AlertDialogAction({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Close>) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-action"
      className={cn(className)}
      {...props}
    />
  );
}

function AlertDialogCancel({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Close>) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      className={cn(className)}
      {...props}
    />
  );
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
};
