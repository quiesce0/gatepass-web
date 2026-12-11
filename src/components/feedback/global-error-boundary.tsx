import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { InternalError } from "@/components/feedback/internal-error";
import type { GlobalErrorBoundaryProps } from "@/types/components/error";
import type { ErrorInfo } from "react";

const logError = (error: unknown, info?: ErrorInfo) => {
  console.error("Global error:", error, info?.componentStack);
};

const RootFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  return (
    <div className="flex min-h-svh flex-col">
      <InternalError error={error} onRetry={resetErrorBoundary} />
    </div>
  );
};

export const GlobalErrorBoundary = ({ children }: GlobalErrorBoundaryProps) => {
  return (
    <ErrorBoundary FallbackComponent={RootFallback} onError={logError}>
      {children}
    </ErrorBoundary>
  );
};
