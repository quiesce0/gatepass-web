import { RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ErrorDetails } from "@/components/feedback/details";
import { ErrorShell } from "@/components/feedback/shell";
import { Button } from "@/components/ui/button";
import type { ErrorFallbackProps } from "@/types/components/error";

const reloadPage = () => window.location.reload();

export const InternalError = ({ error, onRetry }: ErrorFallbackProps) => {
  return (
    <ErrorShell
      role="alert"
      tone="destructive"
      code="500"
      title="Terjadi kesalahan pada sistem"
      description="Halaman tidak dapat ditampilkan saat ini. Silakan coba lagi. Jika masalah berlanjut, muat ulang halaman."
      details={import.meta.env.DEV ? <ErrorDetails error={error} /> : null}
      actions={
        <>
          <Button onClick={onRetry ?? reloadPage}>
            <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
            Coba lagi
          </Button>
          {onRetry && (
            <Button variant="outline" onClick={reloadPage}>
              Muat ulang halaman
            </Button>
          )}
        </>
      }
    />
  );
};
