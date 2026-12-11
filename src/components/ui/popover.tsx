import { createContext, useContext, useMemo, useRef, useState } from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import * as m from "motion/react-m";
import { dropdown } from "@/lib/motion";
import { cn } from "cn";

type RootProps = PopoverPrimitive.Root.Props;
type OpenChangeHandler = NonNullable<RootProps["onOpenChange"]>;
type OpenChangeDetails = Parameters<OpenChangeHandler>[1];
type ActionsRef = NonNullable<RootProps["actionsRef"]>;
type Actions = NonNullable<ActionsRef["current"]>;
type PositionerProps = PopoverPrimitive.Positioner.Props;

interface PopoverContextValue {
  open: boolean;
  actionsRef: ActionsRef;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext() {
  const context = useContext(PopoverContext);

  if (!context) {
    throw new Error("PopoverContent must be used within Popover");
  }

  return context;
}

function Popover({ open: openProp, defaultOpen = false, onOpenChange, ...props }: RootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const actionsRef = useRef<Actions | null>(null);

  const open = openProp ?? uncontrolledOpen;

  const context = useMemo(() => ({ open, actionsRef }), [open]);

  const handleOpenChange = (nextOpen: boolean, eventDetails: OpenChangeDetails) => {
    if (!nextOpen) {
      eventDetails.preventUnmountOnClose();
    }

    if (openProp === undefined) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen, eventDetails);
  };

  return (
    <PopoverContext.Provider value={context}>
      <PopoverPrimitive.Root
        data-slot="popover"
        open={open}
        actionsRef={actionsRef}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </PopoverContext.Provider>
  );
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<PositionerProps, "align" | "alignOffset" | "side" | "sideOffset">) {
  const { open, actionsRef } = usePopoverContext();

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          render={
            <m.div
              variants={dropdown}
              initial="hidden"
              animate={open ? "visible" : "exit"}
              custom={side}
              onAnimationComplete={(definition) => {
                if (definition === "exit" && !open) {
                  actionsRef.current?.unmount();
                }
              }}
            />
          }
          className={cn(
            "z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  );
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  );
}

function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger };
