import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { formatTime24 } from "../utils";
import { invalidClass } from "./form-parts";

type TimeInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
};

/** Input jam 24 jam (HH:mm), tidak bergantung pada pengaturan 12/24 jam browser. */
export const TimeInput = ({ id, value, onChange, onBlur, invalid }: TimeInputProps) => (
  <Input
    id={id}
    inputMode="numeric"
    autoComplete="off"
    placeholder="HH:MM"
    maxLength={5}
    value={value}
    onChange={(e) => onChange(formatTime24(e.target.value))}
    onBlur={onBlur}
    aria-invalid={invalid}
    className={cn("tabular-nums", invalid && invalidClass)}
  />
);
