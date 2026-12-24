import { cn } from "cn";
import { DatePicker } from "@/components/shared/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  BaseFieldProps,
  FieldShellProps,
  FormSectionProps,
  TextareaFieldProps,
  TextFieldProps,
  TimeInputProps,
} from "../types";
import { formatTime24 } from "../utils";

export const INVALID_CLASS =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

export const FormSection = ({ step, title, description, children }: FormSectionProps) => (
  <section className="flex flex-col gap-4 rounded-lg border bg-card/90 dark:bg-card/75 p-4 sm:p-5">
    <header className="flex items-center gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold tabular-nums text-primary-foreground">
        {step}
      </span>

      <div className="min-w-0">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </header>

    {children}
  </section>
);

export const FieldShell = ({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: FieldShellProps) => (
  <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
    {label && <Label htmlFor={htmlFor}>{label}</Label>}

    {children}

    {error ? (
      <p className="text-xs text-destructive" role="alert">
        {error}
      </p>
    ) : (
      hint && <p className="text-xs text-muted-foreground">{hint}</p>
    )}
  </div>
);

const TimeInput = ({ id, value, onChange, onBlur, invalid }: TimeInputProps) => (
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
    className={cn("tabular-nums", invalid && INVALID_CLASS)}
  />
);

export const DateField = ({
  id,
  label,
  value,
  error,
  onBlur,
  onChange,
  minDate = new Date(),
}: BaseFieldProps & { minDate?: Date }) => (
  <FieldShell label={label} htmlFor={id} error={error}>
    <DatePicker
      id={id}
      value={value}
      minDate={minDate}
      onChange={(date) => {
        onChange(date);
        onBlur();
      }}
      invalid={Boolean(error)}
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
      className={cn(className, error && INVALID_CLASS)}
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
      className={cn(error && INVALID_CLASS)}
    />
  </FieldShell>
);
