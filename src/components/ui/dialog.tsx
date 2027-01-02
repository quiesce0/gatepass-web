import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ComponentProps,
} from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import * as m from "motion/react-m";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { backdrop, dialog } from "@/lib/motion";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type RootProps = DialogPrimitive.Root.Props;

type DialogSize = "sm" | "md" | "lg" | "xl" | "full";

interface DialogContextValue {
  open: boolean;
  onExitComplete: () => void;
}

const EXIT_FALLBACK_MS = 600;

const DIALOG_SIZE_CLASSES: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  full: "sm:max-w-4xl",
};

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext() {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error("Dialog components must be used within <Dialog>");
  }

  return context;
}

function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: RootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [exiting, setExiting] = useState(false);
  const [prevOpen, setPrevOpen] = useState(openProp ?? defaultOpen);

  const open = openProp ?? uncontrolledOpen;

  if (open !== prevOpen) {
    setPrevOpen(open);
    setExiting(!open);
  }

  useEffect(() => {
    if (!exiting) return;

    const timer = window.setTimeout(() => {
      setExiting(false);
    }, EXIT_FALLBACK_MS);

    return () => window.clearTimeout(timer);
  }, [exiting]);

  const handleExitComplete = () => {
    setExiting(false);
  };

  const handleOpenChange: NonNullable<RootProps["onOpenChange"]> = (
    nextOpen,
    eventDetails,
  ) => {
    if (openProp === undefined) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen, eventDetails);
  };

  const context: DialogContextValue = {
    open,
    onExitComplete: handleExitComplete,
  };

  return (
    <DialogContext.Provider value={context}>
      <DialogPrimitive.Root
        data-slot="dialog"
        open={open || exiting}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </DialogContext.Provider>
  );
}

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return (
    <DialogPrimitive.Trigger
      data-slot="dialog-trigger"
      {...props}
    />
  );
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return (
    <DialogPrimitive.Portal
      data-slot="dialog-portal"
      {...props}
    />
  );
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return (
    <DialogPrimitive.Close
      data-slot="dialog-close"
      {...props}
    />
  );
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  const { open } = useDialogContext();

  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      render={
        <m.div
          variants={backdrop}
          initial="hidden"
          animate={open ? "visible" : "exit"}
        />
      }
      className={cn(
        "fixed inset-0 z-100 bg-black/40",
        "supports-backdrop-filter:backdrop-blur-xs transform-gpu",
        !open && "pointer-events-none",
        className,
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  size = "lg",
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  size?: DialogSize;
}) {
  const { open, onExitComplete } = useDialogContext();

  return (
    <DialogPortal>
      <DialogOverlay />

      <DialogPrimitive.Popup
        data-slot="dialog-content"
        render={
          <m.div
            variants={dialog}
            initial="hidden"
            animate={open ? "visible" : "exit"}
            onAnimationComplete={(definition) => {
              if (definition === "exit") {
                onExitComplete();
              }
            }}
          />
        }
        className={cn(
          "fixed inset-0 z-101 m-auto",
          "grid h-fit max-h-[calc(100dvh-1.5rem)]",
          "w-[calc(100%-1.5rem)]",
          "gap-4 overflow-y-auto overscroll-contain",
          "rounded-lg",
          "bg-background p-4 text-sm text-popover-foreground",
          "shadow-lg ring-1 ring-foreground/10 outline-none",
          "backdrop-blur-none",
          "sm:w-full",
          DIALOG_SIZE_CLASSES[size],
          "dark:ring-foreground/15",
          "dark:shadow-[0_16px_40px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.08)]",
          !open && "pointer-events-none",
          className,
        )}
        {...props}
      >
        {children}

        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground"
                size="icon-sm"
              />
            }
          >
            <HugeiconsIcon
              icon={Cancel01Icon}
              strokeWidth={2}
            />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1.5 pe-6",
        className,
      )}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: ComponentProps<"div"> & {
  showCloseButton?: boolean;
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4",
        "flex flex-col-reverse gap-2",
        "rounded-b-lg border-t border-border/60",
        "bg-muted/40 p-4",
        "sm:flex-row sm:justify-end",
        "dark:border-foreground/10 dark:bg-muted/25",
        className,
      )}
      {...props}
    >
      {children}

      {showCloseButton && (
        <DialogPrimitive.Close
          render={<Button variant="outline" />}
        >
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

function DialogTitle({
  className,
  ...props
}: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground",
        "*:[a]:underline *:[a]:underline-offset-3",
        "*:[a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
