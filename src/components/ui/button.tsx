import { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { buttonVariants } from "./variants/button-variants";

function Button({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      render={render}
      className={cn(
        buttonVariants({ variant, size, className }),
        "transition-[color,background-color,border-color,box-shadow,filter] duration-150 active:brightness-95",
      )}
      {...props}
    />
  );
}

export { Button };
