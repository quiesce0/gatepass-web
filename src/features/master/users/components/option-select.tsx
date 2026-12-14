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
  onChange: (value: string) => void;
}

export function OptionSelect({
  id,
  label,
  value,
  options,
  placeholder = "Pilih opsi",
  className,
  onChange,
}: OptionSelectProps) {
  const items = [{ label: placeholder, value: null }, ...options];

  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(next ?? "")}>
      <SelectTrigger
        id={id}
        aria-label={label}
        className={cn("data-[size=default]:h-8.5", className)}
      >
        <SelectValue />
      </SelectTrigger>

      <SelectContent alignItemWithTrigger={false}>
        {items.map((item) => (
          <SelectItem key={item.value ?? "placeholder"} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
