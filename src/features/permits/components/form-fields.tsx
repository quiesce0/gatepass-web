import { cn } from "cn";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { todayString } from "../utils";
import { FieldShell, invalidClass } from "./form-parts";
import { TimeInput } from "./time-input";

type BaseFieldProps = {
  id: string;
  label: string;
  value: string;
  error?: string;
  onBlur: () => void;
  onChange: (value: string) => void;
};

type TextFieldProps = BaseFieldProps &
  Pick<ComponentProps<typeof Input>, "placeholder" | "maxLength" | "className">;

type TextareaFieldProps = BaseFieldProps &
  Pick<ComponentProps<typeof Textarea>, "placeholder" | "maxLength" | "rows"> & {
    hint?: string;
  };

export const DateField = ({ id, label, value, error, onBlur, onChange }: BaseFieldProps) => (
  <FieldShell label={label} htmlFor={id} error={error}>
    <Input
      id={id}
      name={id}
      type="date"
      min={todayString()}
      value={value}
      onBlur={onBlur}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={Boolean(error)}
      className={cn(error && invalidClass)}
    />
  </FieldShell>
);

export const TimeField = ({ id, label, value, error, onBlur, onChange }: BaseFieldProps) => (
  <FieldShell label={label} htmlFor={id} error={error}>
    <TimeInput id={id} value={value} onBlur={onBlur} onChange={onChange} invalid={Boolean(error)} />
  </FieldShell>
);

export const TextField = ({
  id,
  label,
  value,
  error,
  onBlur,
  onChange,
  className,
  ...props
}: TextFieldProps) => (
  <FieldShell label={label} htmlFor={id} error={error}>
    <Input
      {...props}
      id={id}
      name={id}
      value={value}
      onBlur={onBlur}
      onChange={(e) => onChange(e.target.value)}
      autoComplete="off"
      aria-invalid={Boolean(error)}
      className={cn(className, error && invalidClass)}
    />
  </FieldShell>
);

export const TextareaField = ({
  id,
  label,
  value,
  error,
  hint,
  onBlur,
  onChange,
  ...props
}: TextareaFieldProps) => (
  <FieldShell label={label} htmlFor={id} error={error} hint={hint}>
    <Textarea
      {...props}
      id={id}
      name={id}
      value={value}
      onBlur={onBlur}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={Boolean(error)}
      className={cn(error && invalidClass)}
    />
  </FieldShell>
);
