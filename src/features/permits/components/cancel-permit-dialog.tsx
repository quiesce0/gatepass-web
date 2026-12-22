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
import { Spinner } from "@/components/ui/spinner";
import { usePermitMutations } from "../hooks/use-permit-mutations";
import type { CancelPermitDialogProps } from "../types";

export const CancelPermitDialog = ({ open, onOpenChange, permit }: CancelPermitDialogProps) => {
  const { cancel } = usePermitMutations();

  const isPending = cancel.isPending;

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const onConfirm = () => {
    if (!permit || isPending) return;

    cancel.mutate(permit.id, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Batalkan izin {permit?.permit_no}?</DialogTitle>

          <DialogDescription>
            Izin yang dibatalkan tidak dapat diajukan kembali atau disetujui. Anda perlu membuat
            izin baru bila barang tetap akan keluar.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline">Kembali</Button>} />

          <Button variant="destructive" disabled={isPending} onClick={onConfirm}>
            {isPending && <Spinner />}

            {isPending ? "Membatalkan..." : "Batalkan izin"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
