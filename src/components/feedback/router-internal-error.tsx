import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { ForbiddenError } from "@/components/feedback/forbidden-error";
import { InternalError } from "@/components/feedback/internal-error";
import { ForbiddenAccessError } from "@/features/auth/access";

export const RouterInternalError = ({ error, reset }: ErrorComponentProps) => {
  const router = useRouter();
  const { reset: resetQueries } = useQueryErrorResetBoundary();

  const handleRetry = () => {
    resetQueries();
    reset();
    void router.invalidate();
  };

  if (error instanceof ForbiddenAccessError) {
    return <ForbiddenError />;
  }

  return <InternalError error={error} onRetry={handleRetry} />;
};
