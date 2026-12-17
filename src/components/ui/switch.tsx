import { useState } from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import * as m from "motion/react-m";
import { cn } from "cn";

type RootProps = SwitchPrimitive.Root.Props;
type CheckedChangeHandler = NonNullable<RootProps["onCheckedChange"]>;
type CheckedChangeDetails = Parameters<CheckedChangeHandler>[1];

type SwitchSize = "sm" | "default";

const SIZE_CLASSES: Record<SwitchSize, string> = {
  sm: "h-3.5 w-6",
  default: "h-[18px] w-8",
};

const THUMB_SIZE_CLASSES: Record<SwitchSize, string> = {
  sm: "size-3",
  default: "size-4",
};

const THUMB_TRANSLATE: Record<SwitchSize, number> = {
  sm: 10,
  default: 14,
};

function Switch({
  className,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  size = "default",
  disabled,
  ...props
}: RootProps & {
  size?: SwitchSize;
}) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);

  const checked = checkedProp ?? uncontrolledChecked;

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
      data-size={size}
      checked={checked}
      disabled={disabled}
      onCheckedChange={handleCheckedChange}
      render={<m.button whileTap={disabled ? undefined : { scale: 0.94 }} />}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent",
        "transition-colors outline-none",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        "data-checked:bg-primary data-unchecked:bg-input",
        "dark:data-unchecked:bg-input/80",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        "group-has-focus-visible/field-label:border-transparent",
        "group-has-focus-visible/field-label:ring-0",
        "dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        render={
          <m.span
            initial={false}
            animate={{
              x: checked ? THUMB_TRANSLATE[size] : 0,
            }}
            transition={{
              type: "spring",
              stiffness: 600,
              damping: 35,
            }}
          />
        }
        className={cn(
          "pointer-events-none block shrink-0 rounded-full bg-background ring-0",
          "dark:data-checked:bg-primary-foreground",
          "dark:data-unchecked:bg-foreground",
          THUMB_SIZE_CLASSES[size],
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
