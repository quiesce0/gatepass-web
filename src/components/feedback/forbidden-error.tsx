import { Home01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { ErrorDetails } from "@/components/feedback/details";
import { ErrorShell } from "@/components/feedback/shell";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/variants/button-variants";
import type { ErrorFallbackProps } from "@/types/components/error";

export const ForbiddenError = ({ error }: Partial<Pick<ErrorFallbackProps, "error">>) => {
  return (
    <ErrorShell
      role="alert"
      tone="destructive"
      code="403"
      title="Akses ditolak"
      description="Anda tidak memiliki izin untuk mengakses halaman ini. Silakan periksa kembali akun Anda atau kembali ke beranda."
      details={import.meta.env.DEV && error ? <ErrorDetails error={error} /> : null}
      actions={
        <>
          <Link to="/" className={buttonVariants()}>
            <HugeiconsIcon icon={Home01Icon} strokeWidth={2} />
            Kembali ke beranda
          </Link>
          <Button variant="outline" onClick={() => window.history.back()}>
            Halaman sebelumnya
          </Button>
        </>
      }
    />
  );
};
