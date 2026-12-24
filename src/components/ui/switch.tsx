import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import * as m from "motion/react-m";
import { useState } from "react";
import { switchThumbVariants, switchVariants } from "./variants/switch-variants";

type RootProps = SwitchPrimitive.Root.Props;
type CheckedChangeHandler = NonNullable<RootProps["onCheckedChange"]>;
type CheckedChangeDetails = Parameters<CheckedChangeHandler>[1];

type SwitchSize = "sm" | "default";

const THUMB_TRANSLATE: Record<SwitchSize, number> = {
  sm: 10,
  default: 14,
};

function Switch({
  className,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  variant = "default",
  size = "default",
  disabled,
  ...props
}: RootProps & VariantProps<typeof switchVariants>) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);

  const checked = checkedProp ?? uncontrolledChecked;
  const resolvedSize: SwitchSize = size ?? "default";

  const handleCheckedChange = (nextChecked: boolean, eventDetails: CheckedChangeDetails) => {
    if (checkedProp === undefined) {
      setUncontrolledChecked(nextChecked);
    }

    onCheckedChange?.(nextChecked, eventDetails);
  };

  return (
    <SwitchPrimitive.Root
      nativeButton
      data-slot="switch"
      data-variant={variant}
      data-size={resolvedSize}
      checked={checked}
      disabled={disabled}
      onCheckedChange={handleCheckedChange}
      render={<m.button whileTap={disabled ? undefined : { scale: 0.94 }} />}
      className={cn(switchVariants({ variant, size: resolvedSize }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        render={
          <m.span
            initial={false}
            animate={{
              x: checked ? THUMB_TRANSLATE[resolvedSize] : 0,
            }}
            transition={{
              type: "spring",
              stiffness: 600,
              damping: 35,
            }}
          />
        }
        className={cn(switchThumbVariants({ variant, size: resolvedSize }))}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch, switchThumbVariants, switchVariants };
