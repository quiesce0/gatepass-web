import type { ReactNode } from "react";

export type ErrorTone = "destructive" | "primary";

export interface ErrorShellProps {
  tone: ErrorTone;
  code: string;
  title: string;
  description: string;
  details?: ReactNode;
  actions: ReactNode;
  meta?: { label: string; value: ReactNode };
  role?: "alert" | "status";
}

export interface ErrorFallbackProps {
  error: unknown;
  onRetry?: () => void;
}

export interface ErrorDetailsProps {
  error: unknown;
  className?: string;
}

export interface GlobalErrorBoundaryProps {
  children: ReactNode;
}
