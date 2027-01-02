import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { HTMLMotionProps } from "motion/react";
import * as m from "motion/react-m";
import { tabsIndicatorTransition, tabsPanel, tabsTap } from "@/lib/motion";
import {
  tabsIndicatorVariants,
  tabsListVariants,
  tabsTriggerVariants,
} from "./variants/tabs-variants";

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      data-orientation={orientation}
      className={cn("group/tabs flex gap-2 data-horizontal:flex-col", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      <TabsIndicator variant={variant} />
      {children}
    </TabsPrimitive.List>
  );
}

function TabsIndicator({ variant }: VariantProps<typeof tabsIndicatorVariants>) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      className={tabsIndicatorVariants({ variant })}
      render={(props, { activeTabPosition, activeTabSize }) => {
        if (!activeTabPosition || !activeTabSize?.width) {
          return <span {...props} />;
        }

        return (
          <m.span
            {...(props as HTMLMotionProps<"span">)}
            initial={false}
            animate={{
              x: activeTabPosition.left,
              y: activeTabPosition.top,
              width: activeTabSize.width,
              height: activeTabSize.height,
            }}
            transition={tabsIndicatorTransition}
          />
        );
      }}
    />
  );
}

function TabsTrigger({ className, disabled, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      disabled={disabled}
      render={<m.button whileTap={disabled ? undefined : tabsTap} />}
      className={cn(tabsTriggerVariants(), className)}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      render={(panelProps, { tabActivationDirection }) => (
        <m.div
          {...(panelProps as HTMLMotionProps<"div">)}
          custom={tabActivationDirection}
          variants={tabsPanel}
          initial={tabActivationDirection === "none" ? false : "hidden"}
          animate={panelProps.hidden ? "hidden" : "visible"}
        />
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
