import { useEffect } from "react";
import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toErrorMessage } from "@/lib/utils/api";
import { useGoodsCategoryMutations } from "../hooks/use-goods-category-mutations";
import type { DeleteGoodsCategoryDialogProps } from "../types";

export const DeleteGoodsCategoryDialog = ({
  open,
  onOpenChange,
  category,
}: DeleteGoodsCategoryDialogProps) => {
  const { remove } = useGoodsCategoryMutations();
  const { reset } = remove;

  const isPending = remove.isPending;
  const errorMessage = remove.isError ? toErrorMessage(remove.error) : null;

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const onConfirm = () => {
    if (!category || isPending) return;

    remove.mutate(category.id, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Hapus {category?.name ?? ""}?</DialogTitle>

          <DialogDescription>
            Kategori yang belum pernah dipakai akan dihapus dari daftar. Bila sudah dipakai pada
            izin, kategori hanya dinonaktifkan.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <Alert variant="destructive" aria-live="polite">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

          <Button variant="destructive" disabled={isPending || !category} onClick={onConfirm}>
            {isPending && (
              <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={2} className="animate-spin" />
            )}

            {isPending ? "Memproses..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
