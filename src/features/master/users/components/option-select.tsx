import type { ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "cn";

interface OptionSelectProps {
  id?: string;
  label: string;
  value: string | null;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
  icon?: ReactNode;
  onChange: (value: string) => void;
}

export function OptionSelect({
  id,
  label,
  value,
  options,
  placeholder,
  className,
  icon,
  onChange,
}: OptionSelectProps) {
  return (
    <Select items={options} value={value} onValueChange={(next) => onChange(next ?? "")}>
      <SelectTrigger
        id={id}
        aria-label={label}
        className={cn("data-[size=default]:h-8.5", className)}
      >
        {icon && <span className="shrink-0 text-muted-foreground [&_svg]:size-4">{icon}</span>}

        <SelectValue placeholder={placeholder} />
      </SelectTrigger>

      <SelectContent alignItemWithTrigger={false}>
        {options.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
