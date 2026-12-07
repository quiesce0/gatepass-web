import type { ComponentProps, ReactNode } from "react";
import type { HugeiconsIcon } from "@hugeicons/react";

export type ErrorTone = "destructive" | "primary";

export type ErrorIcon = ComponentProps<typeof HugeiconsIcon>["icon"];

export type ErrorShellProps = {
  tone: ErrorTone;
  code: string;
  title: string;
  description: string;
  details?: ReactNode;
  actions: ReactNode;
  meta?: { label: string; value: string };
  role?: "alert";
};

export type ErrorFallbackProps = {
  error: unknown;
  onRetry: () => void;
};

export type GlobalErrorBoundaryProps = {
  children: ReactNode;
};

export type ErrorDetailsProps = {
  error: unknown;
  className?: string;
};

export type LocalErrorFallbackProps = {
  error: unknown;
  onRetry: () => void;
  title?: string;
  description?: string;
  className?: string;
};

export type LocalErrorBoundaryProps = {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
  resetKeys?: unknown[];
  onReset?: () => void;
};
