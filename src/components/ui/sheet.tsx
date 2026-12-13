import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import * as m from "motion/react-m";
import { backdrop, slide } from "@/lib/motion";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

type RootProps = SheetPrimitive.Root.Props;
type OpenChangeHandler = NonNullable<RootProps["onOpenChange"]>;
type OpenChangeDetails = Parameters<OpenChangeHandler>[1];
type ActionsRef = NonNullable<RootProps["actionsRef"]>;
type Actions = NonNullable<ActionsRef["current"]>;

type SheetSide = "top" | "right" | "bottom" | "left";

interface SheetContextValue {
  open: boolean;
  actionsRef: ActionsRef;
}

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheetContext() {
  const context = useContext(SheetContext);

  if (!context) {
    throw new Error("SheetOverlay and SheetContent must be used within <Sheet>");
  }

  return context;
}

function Sheet({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: RootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const actionsRef = useRef<Actions | null>(null);

  const open = openProp ?? uncontrolledOpen;

  const context = useMemo(() => ({ open, actionsRef }), [open]);

  const handleOpenChange = (
    nextOpen: boolean,
    eventDetails: OpenChangeDetails,
  ) => {
    if (!nextOpen) {
      eventDetails.preventUnmountOnClose();
    }

    if (openProp === undefined) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen, eventDetails);
  };

  return (
    <SheetContext.Provider value={context}>
      <SheetPrimitive.Root
        data-slot="sheet"
        open={open}
        actionsRef={actionsRef}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </SheetContext.Provider>
  );
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({
  className,
  ...props
}: SheetPrimitive.Backdrop.Props) {
  const { open } = useSheetContext();

  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      render={
        <m.div
          variants={backdrop}
          initial="hidden"
          animate={open ? "visible" : "exit"}
        />
      }
      className={cn(
        "fixed inset-0 z-40 bg-black/20",
        "supports-backdrop-filter:backdrop-blur-xs",
        className,
      )}
      {...props}
    />
  );
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: SheetSide;
  showCloseButton?: boolean;
}) {
  const { open, actionsRef } = useSheetContext();

  return (
    <SheetPortal>
      <SheetOverlay />

      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        render={
          <m.div
            variants={slide[side]}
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
          "fixed z-40 flex flex-col gap-4",
          "bg-popover text-sm text-popover-foreground",
          "shadow-lg outline-none",
          "data-[side=bottom]:inset-x-0",
          "data-[side=bottom]:bottom-0",
          "data-[side=bottom]:h-auto",
          "data-[side=bottom]:border-t",
          "data-[side=left]:inset-y-0",
          "data-[side=left]:left-0",
          "data-[side=left]:h-full",
          "data-[side=left]:w-3/4",
          "data-[side=left]:border-r",
          "data-[side=right]:inset-y-0",
          "data-[side=right]:right-0",
          "data-[side=right]:h-full",
          "data-[side=right]:w-3/4",
          "data-[side=right]:border-l",
          "data-[side=top]:inset-x-0",
          "data-[side=top]:top-0",
          "data-[side=top]:h-auto",
          "data-[side=top]:border-b",
          "data-[side=left]:sm:max-w-sm",
          "data-[side=right]:sm:max-w-sm",
          "border-sidebar-border/60",
          className,
        )}
        {...props}
      >
        {children}

        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-3 right-3"
                size="icon-sm"
              />
            }
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  );
}

function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetOverlay,
  SheetPortal,
};
