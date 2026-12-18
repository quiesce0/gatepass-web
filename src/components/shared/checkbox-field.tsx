import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "cn";

interface CheckboxFieldProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export const CheckboxField = ({
  id,
  label,
  description,
  checked,
  disabled,
  onCheckedChange,
}: CheckboxFieldProps) => (
  <Label
    htmlFor={id}
    className={cn(
      "flex items-start gap-2 rounded-lg border p-2.5 font-normal transition-colors",
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-muted/50",
    )}
  >
    <Checkbox
      id={id}
      checked={checked}
      disabled={disabled}
      onCheckedChange={(value) => onCheckedChange(value === true)}
      className="mt-1"
    />

    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </span>
  </Label>
);
