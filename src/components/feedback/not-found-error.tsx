import { Home01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ErrorShell } from "@/components/feedback/shell";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/variants/button-variants";

export const NotFoundError = () => {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <ErrorShell
      tone="primary"
      code="404"
      title="Halaman tidak ditemukan"
      description="Alamat yang Anda buka tidak tersedia. Halaman mungkin sudah dipindahkan atau dihapus, atau alamatnya salah ketik."
      meta={{ label: "Tautan yang diakses", value: pathname }}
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
