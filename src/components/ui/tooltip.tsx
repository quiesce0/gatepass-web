import { createContext, useContext, useMemo, useRef, useState } from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import * as m from "motion/react-m";
import { tooltip } from "@/lib/motion";
import { cn } from "cn";

type RootProps = TooltipPrimitive.Root.Props;
type OpenChangeHandler = NonNullable<RootProps["onOpenChange"]>;
type OpenChangeDetails = Parameters<OpenChangeHandler>[1];
type ActionsRef = NonNullable<RootProps["actionsRef"]>;
type Actions = NonNullable<ActionsRef["current"]>;

interface TooltipContextValue {
  open: boolean;
  actionsRef: ActionsRef;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext() {
  const context = useContext(TooltipContext);

  if (!context) {
    throw new Error("TooltipContent must be used within <Tooltip>");
  }

  return context;
}

function TooltipProvider({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

function Tooltip({ open: openProp, defaultOpen = false, onOpenChange, ...props }: RootProps) {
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
    <TooltipContext.Provider value={context}>
      <TooltipPrimitive.Root
        data-slot="tooltip"
        open={open}
        actionsRef={actionsRef}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </TooltipContext.Provider>
  );
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  const { open, actionsRef } = useTooltipContext();

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          render={
            <m.div
              variants={tooltip}
              custom={side}
              initial="hidden"
              animate={open ? "visible" : "exit"}
              onAnimationComplete={(definition) => {
                if (definition === "exit") {
                  actionsRef.current?.unmount();
                }
              }}
            />
          }
          className={cn(
            "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background will-change-transform has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm",
            className,
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-xs bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
