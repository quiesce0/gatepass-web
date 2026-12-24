import { useState } from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import * as m from "motion/react-m";
import { checkboxIndicator, checkboxTap } from "@/lib/motion";
import { cn } from "cn";

type RootProps = RadioGroupPrimitive.Props;
type RadioProps = RadioPrimitive.Root.Props;

type RadioGroupProps = RootProps & {
  value?: string;
  defaultValue?: string;
};

function RadioGroup({
  className,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  ...props
}: RadioGroupProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);

  const value = valueProp ?? uncontrolledValue;

  const handleValueChange: NonNullable<RootProps["onValueChange"]> = (nextValue, eventDetails) => {
    if (valueProp === undefined) {
      setUncontrolledValue(nextValue);
    }

    onValueChange?.(nextValue, eventDetails);
  };

  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      value={value}
      onValueChange={handleValueChange}
      className={cn("grid gap-3", className)}
      {...props}
    />
  );
}

function RadioGroupItem({ className, ...props }: RadioProps) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      nativeButton
      render={<m.button whileTap={checkboxTap} />}
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-full border border-input outline-none transition-colors",
        "after:absolute after:-inset-2",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        "data-checked:border-primary",
        "dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        "group-has-disabled/field:opacity-50",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        keepMounted
        data-slot="radio-group-indicator"
        render={<m.span variants={checkboxIndicator} initial={false} animate="checked" />}
        className="grid size-2 place-content-center rounded-full bg-primary"
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
