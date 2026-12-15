import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
import { useGoodsCategoryMutations } from "../hooks/use-goods-category-mutations";
import type { GoodsCategory } from "../types";

type DeleteGoodsCategoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: GoodsCategory | null;
};

export const DeleteGoodsCategoryDialog = ({
  open,
  onOpenChange,
  category,
}: DeleteGoodsCategoryDialogProps) => {
  const { remove } = useGoodsCategoryMutations();

  const onConfirm = async () => {
    if (!category) return;

    try {
      await remove.mutateAsync(category.id);
      onOpenChange(false);
    } catch {
      // Pesan galat sudah ditampilkan lewat toast oleh mutasi.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus {category?.name}?</DialogTitle>

          <DialogDescription>
            Kategori yang belum pernah dipakai akan dihapus. Bila sudah dipakai pada izin, kategori
            hanya dinonaktifkan.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose
            disabled={remove.isPending}
            render={<Button variant="outline">Batal</Button>}
          />

          <Button variant="destructive" disabled={remove.isPending} onClick={onConfirm}>
            {remove.isPending && (
              <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={2} className="animate-spin" />
            )}

            {remove.isPending ? "Memproses..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
