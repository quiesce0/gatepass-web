import { useState } from "react";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import * as m from "motion/react-m";
import { checkboxIndicator, checkboxTap } from "@/lib/motion";
import { cn } from "cn";
import { HugeiconsIcon } from "@hugeicons/react";
import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";

type RootProps = CheckboxPrimitive.Root.Props;
type CheckedChangeHandler = NonNullable<RootProps["onCheckedChange"]>;
type CheckedChangeDetails = Parameters<CheckedChangeHandler>[1];

function Checkbox({
  className,
  checked: checkedProp,
  defaultChecked = false,
  indeterminate = false,
  onCheckedChange,
  ...props
}: RootProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);

  const checked = checkedProp ?? uncontrolledChecked;
  const isActive = checked || indeterminate;

  const handleCheckedChange = (nextChecked: boolean, eventDetails: CheckedChangeDetails) => {
    if (checkedProp === undefined) {
      setUncontrolledChecked(nextChecked);
    }

    onCheckedChange?.(nextChecked, eventDetails);
  };

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      checked={checked}
      indeterminate={indeterminate}
      onCheckedChange={handleCheckedChange}
      nativeButton
      render={<m.button whileTap={checkboxTap} />}
      className={cn(
        "peer relative flex size-3.5 shrink-0 items-center justify-center rounded-[0.25rem] border border-input transition-colors outline-none",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary",
        "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground",
        "data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground",
        "dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:data-checked:bg-primary dark:data-indeterminate:bg-primary",
        "group-has-disabled/field:opacity-50 group-has-focus-visible/field-label:ring-0 group-has-focus-visible/field-label:not-data-checked:border-input group-has-focus-visible/field-label:data-checked:border-primary",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        keepMounted
        data-slot="checkbox-indicator"
        render={
          <m.span
            variants={checkboxIndicator}
            initial={false}
            animate={isActive ? "checked" : "unchecked"}
          />
        }
        className="grid place-content-center text-current [&>svg]:size-3"
      >
        <HugeiconsIcon icon={indeterminate ? MinusSignIcon : Tick02Icon} strokeWidth={2.5} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
