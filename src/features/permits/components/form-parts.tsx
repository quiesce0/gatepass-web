import { cn } from "cn";
import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

type FormSectionProps = {
  step: number;
  title: string;
  description?: string;
  children: ReactNode;
};

export const FormSection = ({ step, title, description, children }: FormSectionProps) => (
  <section className="flex flex-col gap-4 rounded-xl border bg-card/80 p-4 sm:p-5">
    <header className="flex items-start gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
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

type FieldShellProps = {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
};

export const FieldShell = ({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: FieldShellProps) => (
  <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
    <Label htmlFor={htmlFor}>{label}</Label>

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

export const errorText = (errors: unknown[]): string | undefined => {
  const first = errors[0];

  if (typeof first === "string") return first;

  return (first as { message?: string } | undefined)?.message;
};

type FieldMeta = {
  isTouched: boolean;
  isValid: boolean;
  errors: unknown[];
};

export const getFieldError = ({ isTouched, isValid, errors }: FieldMeta) =>
  isTouched && !isValid ? errorText(errors) : undefined;

export const invalidClass =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";
